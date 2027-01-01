
from app.schemas.detection import DetectionItem


def fuse_detections(
    rule_detections: list[DetectionItem],
    ner_detections: list[DetectionItem]
) -> list[DetectionItem]:

    accepted = []

    candidates = [
        *rule_detections,
        *ner_detections
    ]

    candidates.sort(
        key=lambda item: (
            0 if item.source == "rule" else 1,
            item.start,
            -(item.end - item.start)
        )
    )

    for candidate in candidates:
        overlaps = any(
            candidate.start < existing.end
            and candidate.end > existing.start
            for existing in accepted
        )

        if not overlaps:
            accepted.append(candidate)

    return sorted(
        accepted,
        key=lambda item: (item.start, item.end)
    )
