"""Forecast hourly bike rides per station in Austin, up to 7 days ahead.

Run: python idea/bike_rental_forecast.py
Tests on 2018, then writes the 7 days after the data ends to idea/data/forecast.csv.
"""
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import urlopen

import numpy as np
import pandas as pd
from sklearn.compose import make_column_transformer
from sklearn.ensemble import HistGradientBoostingRegressor
from sklearn.linear_model import Ridge
from sklearn.metrics import mean_absolute_error, r2_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder

DATA = Path(__file__).parent / "data"
URL = "https://data.austintexas.gov/resource/tyfh-5r8s.csv?"
# Most stations were renamed on 2016-01-01, so older history does not join up.
YEARS = [2016, 2017, 2018]
WEEK = 168
FEATURES = ["hour", "weekday", "month", "last_week_ratio", "four_week_ratio"]


def load_year(year):
    path = DATA / f"{year}.csv"
    if not path.exists():
        limit = 1_000_000
        query = urlencode({
            "$select": "checkout_kiosk as station,date_trunc_ymd(checkout_datetime) as day,"
                       "date_extract_hh(checkout_datetime) as hour,count(*) as rides",
            "$where": f"checkout_datetime >= '{year}-01-01' AND checkout_datetime < '{year + 1}-01-01'",
            "$group": "station,day,hour",
            "$order": "station,day,hour",
            "$limit": limit,
        })
        with urlopen(URL + query, timeout=120) as response:
            body = response.read()
        if not 1 < body.count(b"\n") < limit:
            raise RuntimeError(f"Empty or cut-off download for {year}")
        DATA.mkdir(exist_ok=True)
        path.write_bytes(body)
    return pd.read_csv(path)


def hourly_table(trips):
    """One row per hour, one column per station; hours without rides count as 0."""
    start = pd.to_datetime(trips["day"]) + pd.to_timedelta(trips["hour"], unit="h")
    wide = trips.assign(start=start, station=trips["station"].str.strip()).pivot_table(
        index="start", columns="station", values="rides", aggfunc="sum")
    # Under 100 rides means an event, office or repair shop, not a station.
    wide = wide.loc[:, wide.sum() >= 100]
    wide = wide.reindex(pd.date_range(wide.index.min().normalize(),
                                      wide.index.max().normalize() + pd.Timedelta(hours=23), freq="h"))
    is_open = wide.ffill().notna() & wide.bfill().notna()
    return wide.fillna(0).where(is_open)


def make_features(wide):
    """Every input is at least a week old, so it is known 7 days ahead."""
    columns = {
        "rides": wide,
        "last_week": wide.shift(WEEK),
        "four_week_mean": sum(wide.shift(WEEK * k) for k in range(1, 5)) / 4,
        "station_level": wide.shift(WEEK).rolling(WEEK, min_periods=24).mean(),
    }
    table = pd.DataFrame({name: frame.stack(future_stack=True) for name, frame in columns.items()})
    table.index.names = ["start", "station"]
    table = table.reset_index()
    table["hour"] = table["start"].dt.hour
    table["weekday"] = table["start"].dt.day_of_week
    table["month"] = table["start"].dt.month
    # The floor stops division by zero; a station in its first days has no level yet.
    table["station_level"] = table["station_level"].clip(lower=0.05).fillna(0.05)
    table["last_week_ratio"] = table["last_week"] / table["station_level"]
    table["four_week_ratio"] = table["four_week_mean"] / table["station_level"]
    return table


def train_and_predict(train, ahead):
    """Predict rides relative to each station's recent level.

    Trees cannot predict above what they saw in training, so predicting plain
    ride counts fails when demand jumps, as it did in 2018.
    """
    model = HistGradientBoostingRegressor(loss="poisson", random_state=0)
    level = train["station_level"]
    model.fit(train[FEATURES], train["rides"] / level, sample_weight=level)
    return model.predict(ahead[FEATURES]) * ahead["station_level"]


def evaluate(table, year):
    """Train on every year before `year`, test on `year`."""
    known = table.dropna(subset="rides")
    train, test = known[known["start"].dt.year < year], known[known["start"].dt.year == year]
    calendar = ["station", "hour", "weekday", "month"]
    linear = make_pipeline(
        make_column_transformer((OneHotEncoder(handle_unknown="ignore"), calendar)), Ridge())
    predictions = {
        "Always the training average": np.full(len(test), train["rides"].mean()),
        "Linear regression (notebook's method)": linear.fit(train[calendar], train["rides"]).predict(test[calendar]),
        "Copy last week": test["last_week"].fillna(0),
        "Forecast model": train_and_predict(train, test),
    }
    scores = pd.DataFrame({
        name: {"R2": r2_score(test["rides"], p), "MAE": mean_absolute_error(test["rides"], p),
               "mean predicted": np.mean(p)} for name, p in predictions.items()}).T
    print(f"\n{year} test: {len(test):,} station-hours, actual mean {test['rides'].mean():.3f}")
    pearl = (test["station"] == "22nd & Pearl").to_numpy()
    if pearl.any():
        scores["22nd & Pearl mean"] = [np.asarray(p)[pearl].mean() for p in predictions.values()]
        print(f"22nd & Pearl actual mean {test['rides'][pearl].mean():.3f}")
    print(scores.round(3).to_string())


def forecast_next_week(wide):
    last = wide.index[-1]
    current = wide.loc[:, wide.tail(4 * WEEK).sum() > 0]
    future = pd.date_range(last + pd.Timedelta(hours=1), periods=WEEK, freq="h")
    # A station quiet for its last few days is still open, so its gaps are zeros.
    current = current.where(current.ffill().isna(), current.fillna(0))
    table = make_features(current.reindex(current.index.append(future)))
    known = make_features(wide).dropna(subset="rides")
    ahead = table[table["start"] > last].copy()
    ahead["predicted_rides"] = train_and_predict(known, ahead).round(2)
    return ahead[["station", "start", "predicted_rides"]]


def self_check():
    trips = pd.DataFrame({"station": ["A", "A", "Shop"], "day": ["2018-01-01", "2018-01-09", "2018-01-02"],
                          "hour": [5, 5, 5], "rides": [60, 70, 1]})
    wide = hourly_table(trips)
    assert list(wide.columns) == ["A"]
    assert wide["A"].sum() == 130 and wide.loc["2018-01-03 05:00", "A"] == 0
    row = make_features(wide).set_index("start").loc["2018-01-08 05:00"]
    assert row["last_week"] == 60


if __name__ == "__main__":
    self_check()
    trips = pd.concat([load_year(year) for year in YEARS])
    wide = hourly_table(trips)
    daily = wide.resample("D").sum(min_count=1).stack()
    print("Average daily rides per station:",
          daily.groupby(daily.index.get_level_values(0).year).mean().round(1).to_dict())
    table = make_features(wide)
    for year in YEARS[1:]:
        evaluate(table, year)
    forecast = forecast_next_week(wide)
    forecast.to_csv(DATA / "forecast.csv", index=False)
    print(f"Saved {len(forecast):,} rows to {DATA / 'forecast.csv'}")
