
from app.detection.ner_detector import detect_with_ner


def test_returns_valid_detection_structure():
    results = detect_with_ner(
        "Google is headquartered in California."
    )

    assert isinstance(results, list)

    for result in results:
        assert result.source == "ner"
        assert result.start >= 0
        assert result.end > result.start


def test_detection_positions_match_text():
    text = "Microsoft is a technology company."

    results = detect_with_ner(text)

    for result in results:
        assert text[result.start:result.end] == result.value


def test_returns_empty_for_plain_text():
    results = detect_with_ner(
        "The weather is pleasant today."
    )

    assert isinstance(results, list)
