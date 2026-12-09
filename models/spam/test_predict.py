from fastapi.testclient import TestClient

from app import app

client = TestClient(app)


class TestPredict:
    def test_spam_text(self):
        response = client.post("/predict", json={"text": "WINNER!! You have won a free prize. Call 09061701461 now to claim"})
        assert response.status_code == 200
        assert response.json()["label"] == "spam"

    def test_normal_text(self):
        response = client.post("/predict", json={"text": "Are we still meeting for lunch tomorrow?"})
        assert response.status_code == 200
        assert response.json()["label"] == "ham"
