import json
import os
import time
from pathlib import Path

from fastapi import FastAPI

from predictor import Input, Predictor

predictor = Predictor(Path(os.environ.get("MODEL_DIR", "model")))

app = FastAPI()

@app.post("/predict")
def predict(data: Input):
    start = time.perf_counter()
    result = predictor.predict(data)
    print(json.dumps({
        "event": "predict",
        "model_version": predictor.version,
        "score": predictor.score,
        **result,
        "latency_ms": round((time.perf_counter() - start) * 1000, 1),
    }), flush=True)
    return result

@app.get("/health")
def health():
    return {"status": "ok"}

@app.get("/version")
def version():
    return {
        "commit": os.environ.get("GIT_SHA", "unknown"),
        "model": os.environ.get("MODEL_NAME", "unknown"),
        "model_version": predictor.version,
        "score": predictor.score,
    }

