
import re

from app.schemas.detection import DetectionItem


INVALID_PERSON_ENTITIES = {
    "i",
    "me",
    "my",
    "we",
    "us",
    "our",
    "you",
    "he",
    "she",
    "they",
    "it",
}

INVALID_ORGANIZATION_ENTITIES = {
    "my college",
    "my company",
    "my school",
    "my university",
}

EMAIL_PATTERN = re.compile(
    r"\b[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+"
    r"@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}\b"
)


def filter_ner_detections(
    detections: list[DetectionItem],
    text: str = "",
) -> list[DetectionItem]:

    email_spans = [
        match.span()
        for match in EMAIL_PATTERN.finditer(text)
    ]

    filtered = []

    for item in detections:
        normalized_value = item.value.strip().casefold()

        if (
            item.category == "PERSON"
            and normalized_value in INVALID_PERSON_ENTITIES
        ):
            continue

        if (
            item.category == "ORGANIZATION"
            and normalized_value in INVALID_ORGANIZATION_ENTITIES
        ):
            continue

        if item.category == "PERSON":
            overlaps_email = any(
                item.start < email_end and item.end > email_start
                for email_start, email_end in email_spans
            )

            if overlaps_email:
                continue

        filtered.append(item)

    return filtered
