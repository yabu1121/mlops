import os
from pathlib import Path

import skops.io as sio
import yaml
from fastapi import FastAPI
from pydantic import BaseModel

MODEL_DIR = Path(os.environ.get("MODEL_DIR", "model"))

model = sio.load(MODEL_DIR / "model.skops")
labels = yaml.safe_load((MODEL_DIR / "MLmodel").read_text())["metadata"]["labels"]

app = FastAPI()

class PredictRequest(BaseModel):
    text: str

@app.post("/predict")
def predict(request: PredictRequest):
    probabilities = model.predict_proba([request.text])[0]
    index = probabilities.argmax()
    return {"label": labels[index], "probabilities": float(probabilities[index])}
