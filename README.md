# ML Library

Machine learning models, grouped by field:

- [medical](medical/PROGRESS.md)
- [financial](financial/PROGRESS.md)
- [business](business/PROGRESS.md)
- [computer_vision](computer_vision/PROGRESS.md)
- [idea](idea/PROGRESS.md)

After each work session, update that folder's `PROGRESS.md`: the last step done, the next step, and a new change log row.

## Setup (Windows, needs [uv](https://docs.astral.sh/uv/))

```
uv venv --python 3.11
uv pip install -r requirements.txt
.venv\Scripts\activate
```

In VS Code, choose `.venv` as the Python interpreter or notebook kernel.

Put datasets in a `data/` folder and trained models in a `models/` folder. Git ignores both.
