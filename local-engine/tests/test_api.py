
from fastapi.testclient import TestClient

from app.main import app
from app.detection.model_manager import ModelLoadError


client = TestClient(app)


def test_health_endpoint():
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


def test_ready_endpoint_when_model_not_loaded(monkeypatch):
    monkeypatch.setattr(
        "app.main.is_model_loaded",
        lambda: False,
    )

    response = client.get("/ready")

    assert response.status_code == 503


def test_ready_endpoint_when_model_loaded(monkeypatch):
    monkeypatch.setattr(
        "app.main.is_model_loaded",
        lambda: True,
    )

    response = client.get("/ready")

    assert response.status_code == 200
    assert response.json()["model_loaded"] is True


def test_detect_endpoint_detects_email():
    response = client.post(
        "/api/v1/detect",
        json={
            "text": "Contact me at harshini@example.com."
        },
    )

    assert response.status_code == 200

    detections = response.json()["detections"]

    assert any(
        item["category"] == "EMAIL"
        and item["value"] == "harshini@example.com"
        and item["source"] == "rule"
        for item in detections
    )


def test_detect_endpoint_returns_empty_for_normal_text():
    response = client.post(
        "/api/v1/detect",
        json={
            "text": "The weather is pleasant today."
        },
    )

    assert response.status_code == 200
    assert response.json()["detections"] == []


def test_detect_endpoint_returns_503_when_model_fails(monkeypatch):
    def failed_detection(text):
        raise ModelLoadError("Local NER model unavailable.")

    monkeypatch.setattr(
        "app.main.detect_with_ner",
        failed_detection,
    )

    response = client.post(
        "/api/v1/detect",
        json={
            "text": "My name is Harshini."
        },
    )

    assert response.status_code == 503
    assert response.json()["detail"] == "Local NER model unavailable."
