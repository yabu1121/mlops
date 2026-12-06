from fastapi.testclient import TestClient

from app import app

client = TestClient(app)


class TestHealth:
    def test_returns_ok(self):
        response = client.get("/health")
        assert response.status_code == 200
        assert response.json() == {"status": "ok"}


class TestVersion:
    def test_has_model_version(self):
        response = client.get("/version")
        assert response.status_code == 200
        assert response.json()["model_version"]


class TestPredict:
    def test_space_text(self):
        response = client.post("/predict", json={"text": "NASA launched a rocket to orbit"})
        assert response.status_code == 200
        assert response.json()["label"] == "sci.space"
        assert 0 <= response.json()["probability"] <= 1

    def test_without_text(self):
        response = client.post("/predict", json={"message": "hello"})
        assert response.status_code == 422
