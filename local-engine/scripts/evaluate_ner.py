
from app.detection.ner_detector import detect_with_ner


DATASET = [
    {
        "text": "Satya Nadella is the CEO of Microsoft.",
        "expected": [
            ("PERSON", "Satya Nadella"),
            ("ORGANIZATION", "Microsoft")
        ]
    },
    {
        "text": "Harshini studies at Coimbatore Institute of Technology.",
        "expected": [
            ("PERSON", "Harshini"),
            ("ORGANIZATION", "Coimbatore Institute of Technology")
        ]
    },
    {
        "text": "Google has an office in India.",
        "expected": [
            ("ORGANIZATION", "Google"),
            ("LOCATION", "India")
        ]
    },
    {
        "text": "Elon Musk founded SpaceX.",
        "expected": [
            ("PERSON", "Elon Musk"),
            ("ORGANIZATION", "SpaceX")
        ]
    },
    {
        "text": "I live in Chennai and work at Infosys.",
        "expected": [
            ("LOCATION", "Chennai"),
            ("ORGANIZATION", "Infosys")
        ]
    },
    {
        "text": "The weather is pleasant today.",
        "expected": []
    },
    {
        "text": "Python is a programming language.",
        "expected": []
    },
    {
        "text": "Amazon operates in the United States.",
        "expected": [
            ("ORGANIZATION", "Amazon"),
            ("LOCATION", "United States")
        ]
    }
]


def evaluate():

    true_positive = 0
    false_positive = 0
    false_negative = 0

    for sample in DATASET:

        text = sample["text"]

        expected = set(sample["expected"])

        detected_results = detect_with_ner(text)

        detected = {
            (item.category, item.value)
            for item in detected_results
        }

        correct = expected & detected
        incorrect = detected - expected
        missed = expected - detected

        true_positive += len(correct)
        false_positive += len(incorrect)
        false_negative += len(missed)

        print(f"\nText: {text}")
        print(f"Expected: {expected}")
        print(f"Detected: {detected}")

        if incorrect:
            print(f"False positives: {incorrect}")

        if missed:
            print(f"Missed entities: {missed}")

    precision = (
        true_positive / (true_positive + false_positive)
        if true_positive + false_positive else 0
    )

    recall = (
        true_positive / (true_positive + false_negative)
        if true_positive + false_negative else 0
    )

    f1 = (
        2 * precision * recall / (precision + recall)
        if precision + recall else 0
    )

    print("\n========== NER EVALUATION ==========")
    print(f"True positives:  {true_positive}")
    print(f"False positives: {false_positive}")
    print(f"False negatives: {false_negative}")
    print(f"Precision:       {precision:.2%}")
    print(f"Recall:          {recall:.2%}")
    print(f"F1-score:        {f1:.2%}")


if __name__ == "__main__":
    evaluate()
