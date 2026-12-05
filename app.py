import mlflow.sklearn
from fastapi import FastAPI
from pydantic import BaseModel


LABELS = ["rec.autos", "sci.space"]

model = mlflow.sklearn.load_model("models:/newsgroup-classifier/latest")

app = FastAPI()

class PredictRequest(BaseModel):
    text: str

@app.post("/predict")
def predict(request: PredictRequest):
    probabilities = model.predict_proba([request.text])[0]
    index = probabilities.argmax()
    return {"label": LABELS[index], "probabilities": float(probabilities[index])}
