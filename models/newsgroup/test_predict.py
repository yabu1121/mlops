from fastapi.testclient import TestClient

from app import app

client = TestClient(app)


class TestPredict:
    def test_space_text(self):
        response = client.post("/predict", json={"text": "NASA launched a rocket to orbit"})
        assert response.status_code == 200
        assert response.json()["label"] == "sci.space"
        assert 0 <= response.json()["probability"] <= 1
