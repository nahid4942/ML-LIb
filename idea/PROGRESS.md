# idea models: progress

**Last step done:** bike rental forecast model built and tested (2026-12-25)
**Next step:** try adding weather, holidays and events such as SXSW

## Models

| Model | Dataset | Status | Best score |
|-------|---------|--------|------------|
| [Bike rental forecast](bike_rental_forecast.py) | Austin MetroBike trips, 2016-2018 | Working | 2018 test: R2 0.418, MAE 0.641 rides per station-hour |

Based on [the BigQuery exercise](bigquery-machine-learning-exercise.ipynb).

## Change log (newest first)

| Date | What changed | Result |
|------|--------------|--------|
| 2026-12-25 | Predict rides relative to each station's recent level | 2018 R2 0.167 -> 0.418 |
| 2026-12-25 | First version, predicting plain ride counts | R2 0.167, worse than copying last week (0.292) |
| 2026-12-25 | Folder created, BigQuery exercise moved here | - |
