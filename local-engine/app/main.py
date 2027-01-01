
from fastapi import FastAPI, HTTPException

from app.detection.rule_detector import detect_with_rules
from app.detection.ner_detector import (
    detect_with_ner,
    is_model_loaded,
)
from app.detection.model_manager import ModelLoadError
from app.detection.fusion import fuse_detections

from app.schemas.detection import (
    DetectionRequest,
    DetectionResponse,
)


app = FastAPI(
    title="AgentShield Local Intelligence Engine",
    description="Local-first sensitive information detection service",
    version="0.3.0",
)


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "AgentShield Local Intelligence Engine",
    }


@app.get("/ready")
def readiness_check():
    if not is_model_loaded():
        raise HTTPException(
            status_code=503,
            detail="NER model is not loaded.",
        )

    return {
        "status": "ready",
        "model_loaded": True,
    }


@app.post(
    "/api/v1/detect",
    response_model=DetectionResponse,
)
def detect(request: DetectionRequest):
    rule_detections = detect_with_rules(request.text)

    try:
        ner_detections = detect_with_ner(request.text)
    except ModelLoadError as error:
        raise HTTPException(
            status_code=503,
            detail=str(error),
        ) from error

    detections = fuse_detections(
        rule_detections,
        ner_detections,
    )

    return DetectionResponse(
        detections=detections,
    )
