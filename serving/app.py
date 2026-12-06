import os
from pathlib import Path

from fastapi import FastAPI

from predictor import Input, Predictor

predictor = Predictor(Path(os.environ.get("MODEL_DIR", "model")))

app = FastAPI()

@app.post("/predict")
def predict(data: Input):
    return predictor.predict(data)

@app.get("/health")
def health():
    return {"status": "ok"}

@app.get("/version")
def version():
    return {
        "commit": os.environ.get("GIT_SHA", "unknown"),
        "model": os.environ.get("MODEL_NAME", "unknown"),
        "model_version": predictor.version,
    }
