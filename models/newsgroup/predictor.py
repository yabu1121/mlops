from pathlib import Path

import skops.io as sio
import yaml
from pydantic import BaseModel

class Input(BaseModel):
    text: str

class Predictor:
    def __init__(self, model_dir: Path):
        self.model = sio.load(model_dir / "model.skops")
        mlmodel = yaml.safe_load((model_dir / "MLmodel").read_text())
        self.labels = mlmodel["metadata"]["labels"]
        self.version = mlmodel["run_id"]
        self.score = mlmodel["metadata"].get("score")

    def predict(self, data: Input) -> dict:
        probabilities = self.model.predict_proba([data.text])[0]
        index = probabilities.argmax()
        return {"label": self.labels[index], "probability": float(probabilities[index])}
