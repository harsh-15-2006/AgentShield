
import re

from app.schemas.detection import DetectionItem


PATTERNS = [
    {
        "category": "EMAIL",
        "regex": re.compile(
            r"\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b",
            re.IGNORECASE
        ),
        "confidence": 1.0
    },
    {
        "category": "PHONE",
        "regex": re.compile(
            r"(?<!\w)(?:\+?91[\s.-]?)?[6-9]\d{4}[\s.-]?\d{5}(?!\w)"
        ),
        "confidence": 0.95
    },
    {
        "category": "API_KEY",
        "regex": re.compile(
            r"\b(?:sk-[A-Za-z0-9_-]{20,}|gh[pousr]_[A-Za-z0-9]{20,}|AIza[A-Za-z0-9_-]{30,})\b"
        ),
        "confidence": 0.95
    }
]


PIN_PATTERN = re.compile(
    r"\b(?:pin(?:\s*code)?|pincode|postal\s*code|post\s*code)"
    r"\b(?:\s*(?:is|:|#|-))?\s*([1-9]\d{5})\b",
    re.IGNORECASE
)


def detect_with_rules(text: str) -> list[DetectionItem]:
    detections = []

    for pattern in PATTERNS:
        for match in pattern["regex"].finditer(text):
            detections.append(
                DetectionItem(
                    category=pattern["category"],
                    value=match.group(),
                    start=match.start(),
                    end=match.end(),
                    confidence=pattern["confidence"],
                    source="rule"
                )
            )

    for match in PIN_PATTERN.finditer(text):
        value = match.group(1)

        if not value:
            continue

        start = match.start(1)
        end = match.end(1)

        detections.append(
            DetectionItem(
                category="PIN_CODE",
                value=value,
                start=start,
                end=end,
                confidence=0.85,
                source="rule"
            )
        )

    detections.sort(key=lambda item: (item.start, item.end))

    filtered = []
    last_end = -1

    for detection in detections:
        if detection.start < last_end:
            continue

        filtered.append(detection)
        last_end = detection.end

    return filtered
