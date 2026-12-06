from pathlib import Path

import skops.io as sio
import yaml
from pydantic import BaseModel

class Input(BaseModel):
    text: str

class Predictor:
    def __init__(self, model_dir: Path):
        self.model = sio.load(model_dir / "model.skops")
        self.labels = yaml.safe_load((model_dir / "MLmodel").read_text())["metadata"]["labels"]

    def predict(self, data: Input) -> dict:
        probabilities = self.model.predict_proba([data.text])[0]
        index = probabilities.argmax()
        return {"label": self.labels[index], "probabilities": float(probabilities[index])}
