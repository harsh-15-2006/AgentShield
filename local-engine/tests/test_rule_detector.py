
from app.detection.rule_detector import detect_with_rules


def test_detects_email():
    results = detect_with_rules(
        "Contact me at test@example.com"
    )

    assert len(results) == 1
    assert results[0].category == "EMAIL"
    assert results[0].value == "test@example.com"


def test_detects_indian_phone():
    results = detect_with_rules(
        "My number is +91 98765 43210"
    )

    assert len(results) == 1
    assert results[0].category == "PHONE"


def test_detects_contextual_pin_code():
    results = detect_with_rules(
        "My PIN code is 624001"
    )

    assert len(results) == 1
    assert results[0].category == "PIN_CODE"
    assert results[0].value == "624001"


def test_ignores_unlabelled_six_digit_number():
    results = detect_with_rules(
        "My reference number is 624001"
    )

    assert results == []


def test_returns_correct_text_positions():
    text = "Email: test@example.com"

    results = detect_with_rules(text)

    detection = results[0]

    assert text[detection.start:detection.end] == detection.value


def test_returns_empty_for_normal_text():
    results = detect_with_rules(
        "Hello, how are you today?"
    )

    assert results == []
