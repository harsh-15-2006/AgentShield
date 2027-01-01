
import truststore

truststore.inject_into_ssl()

from gliner import GLiNER

from app.detection.model_manager import (
    NERModelManager,
)
from app.detection.ner_filter import filter_ner_detections
from app.schemas.detection import DetectionItem


MODEL_NAME = "urchade/gliner_small-v2.1"

ENTITY_LABELS = [
    "person",
    "organization",
    "location",
]

ENTITY_CATEGORIES = {
    "person": "PERSON",
    "organization": "ORGANIZATION",
    "location": "LOCATION",
}

CONFIDENCE_THRESHOLD = 0.5


def create_ner_model(model_id: str, **kwargs):
    return GLiNER.from_pretrained(
        model_id,
        **kwargs,
    )


model_manager = NERModelManager(create_ner_model)


def is_model_loaded() -> bool:
    return model_manager.is_loaded


def detect_with_ner(text: str) -> list[DetectionItem]:
    model = model_manager.get_model()

    predictions = model.predict_entities(
        text,
        ENTITY_LABELS,
        threshold=CONFIDENCE_THRESHOLD,
    )

    detections = []

    for prediction in predictions:
        category = ENTITY_CATEGORIES.get(
            prediction["label"].casefold()
        )

        if category is None:
            continue

        detections.append(
            DetectionItem(
                category=category,
                value=prediction["text"],
                start=prediction["start"],
                end=prediction["end"],
                confidence=float(prediction["score"]),
                source="ner",
            )
        )

    return filter_ner_detections(
        detections,
        text,
    )
