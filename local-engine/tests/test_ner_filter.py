
from app.detection.ner_filter import filter_ner_detections
from app.schemas.detection import DetectionItem


def create_detection(category, value):
    return DetectionItem(
        category=category,
        value=value,
        start=0,
        end=len(value),
        confidence=0.9,
        source="ner"
    )


def test_removes_first_person_pronoun():
    detections = [
        create_detection("PERSON", "I")
    ]

    result = filter_ner_detections(detections)

    assert result == []


def test_removes_invalid_organization():
    detections = [
        create_detection("ORGANIZATION", "My college")
    ]

    result = filter_ner_detections(detections)

    assert result == []


def test_preserves_valid_person():
    detections = [
        create_detection("PERSON", "Harshini")
    ]

    result = filter_ner_detections(detections)

    assert len(result) == 1
    assert result[0].value == "Harshini"


def test_preserves_valid_organization():
    detections = [
        create_detection("ORGANIZATION", "Microsoft")
    ]

    result = filter_ner_detections(detections)

    assert len(result) == 1
    assert result[0].value == "Microsoft"


def test_preserves_valid_location():
    detections = [
        create_detection("LOCATION", "Coimbatore")
    ]

    result = filter_ner_detections(detections)

    assert len(result) == 1
    assert result[0].value == "Coimbatore"


def test_removes_multiple_invalid_entities():
    detections = [
        create_detection("PERSON", "I"),
        create_detection("ORGANIZATION", "My college"),
        create_detection("PERSON", "Harshini"),
    ]

    result = filter_ner_detections(detections)

    assert len(result) == 1
    assert result[0].value == "Harshini"


def test_filter_is_case_insensitive():
    detections = [
        create_detection("PERSON", "YOU"),
        create_detection("PERSON", "Me"),
    ]

    result = filter_ner_detections(detections)

    assert result == []


def test_removes_person_detected_inside_email():
    text = "My email address is harshini@gmail.com."

    email_start = text.index("harshini")
    email_end = email_start + len("harshini")

    detection = DetectionItem(
        category="PERSON",
        value="harshini",
        start=email_start,
        end=email_end,
        confidence=0.96,
        source="ner",
    )

    result = filter_ner_detections([detection], text)

    assert result == []


def test_preserves_person_outside_email():
    text = "My email is ravi@gmail.com and my colleague is Meena."

    email_start = text.index("ravi")
    meena_start = text.index("Meena")

    detection = DetectionItem(
        category="PERSON",
        value="Meena",
        start=meena_start,
        end=meena_start + len("Meena"),
        confidence=0.96,
        source="ner",
    )

    result = filter_ner_detections([detection], text)

    assert len(result) == 1
    assert result[0].value == "Meena"


def test_preserves_lowercase_person_outside_email():
    text = "harshini is learning artificial intelligence."

    detection = DetectionItem(
        category="PERSON",
        value="harshini",
        start=0,
        end=8,
        confidence=0.96,
        source="ner",
    )

    result = filter_ner_detections([detection], text)

    assert len(result) == 1
    assert result[0].value == "harshini"

