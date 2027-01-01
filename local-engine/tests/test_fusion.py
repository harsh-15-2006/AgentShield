
from app.detection.fusion import fuse_detections
from app.schemas.detection import DetectionItem


def make_detection(
    category,
    value,
    start,
    end,
    source
):
    return DetectionItem(
        category=category,
        value=value,
        start=start,
        end=end,
        confidence=0.95,
        source=source
    )


def test_rule_detection_has_priority():

    rule = make_detection(
        "EMAIL", "test@example.com",
        10, 26, "rule"
    )

    ner = make_detection(
        "ORGANIZATION", "test@example.com",
        10, 26, "ner"
    )

    results = fuse_detections([rule], [ner])

    assert len(results) == 1
    assert results[0].source == "rule"


def test_overlapping_ner_detection_is_removed():

    rule = make_detection(
        "EMAIL", "test@example.com",
        10, 26, "rule"
    )

    ner = make_detection(
        "PERSON", "test",
        10, 14, "ner"
    )

    results = fuse_detections([rule], [ner])

    assert len(results) == 1
    assert results[0].category == "EMAIL"


def test_independent_detections_are_preserved():

    rule = make_detection(
        "EMAIL", "test@example.com",
        10, 26, "rule"
    )

    ner = make_detection(
        "PERSON", "Harshini",
        0, 8, "ner"
    )

    results = fuse_detections([rule], [ner])

    assert len(results) == 2


def test_results_are_sorted_by_position():

    first = make_detection(
        "PERSON", "Harshini",
        0, 8, "ner"
    )

    second = make_detection(
        "EMAIL", "test@example.com",
        20, 36, "rule"
    )

    results = fuse_detections(
        [second],
        [first]
    )

    assert results[0].value == "Harshini"
    assert results[1].value == "test@example.com"
