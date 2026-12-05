import os
import mlflow.sklearn
from fastapi import FastAPI
from pydantic import BaseModel

MODEL_URI = os.environ.get("MODEL_URI", "models:/newsgroup-classifier/latest")

model = mlflow.sklearn.load_model(MODEL_URI)
labels = mlflow.models.get_model_info(MODEL_URI).metadata["labels"]

app = FastAPI()

class PredictRequest(BaseModel):
    text: str

@app.post("/predict")
def predict(request: PredictRequest):
    probabilities = model.predict_proba([request.text])[0]
    index = probabilities.argmax()
    return {"label": labels[index], "probabilities": float(probabilities[index])}
