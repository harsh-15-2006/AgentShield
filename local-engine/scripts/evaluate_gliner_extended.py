
import time
import truststore

truststore.inject_into_ssl()

from gliner import GLiNER
from scripts.gliner_eval_dataset import EVALUATION_DATASET


MODEL_NAME = "urchade/gliner_small-v2.1"

LABELS = [
    "person",
    "organization",
    "location"
]


def normalize_category(category: str) -> str:
    return category.upper()


def evaluate():

    print("Loading GLiNER model...")

    model = GLiNER.from_pretrained(MODEL_NAME)
    model.to("cpu")

    print("Model loaded successfully!")

    true_positive = 0
    false_positive = 0
    false_negative = 0

    total_inference_time = 0.0

    all_false_positives = []
    all_false_negatives = []

    for index, sample in enumerate(EVALUATION_DATASET, start=1):

        text = sample["text"]

        expected = {
            (category, value)
            for category, value in sample["entities"]
        }

        start_time = time.perf_counter()

        predictions = model.predict_entities(
            text,
            LABELS,
            threshold=0.5
        )

        elapsed = time.perf_counter() - start_time
        total_inference_time += elapsed

        predicted = set()

        for entity in predictions:
            category = normalize_category(entity["label"])
            value = entity["text"]

            predicted.add((category, value))

            print(
                f"  Detection: {category} | "
                f"Value: {value} | "
                f"Confidence: {entity['score']:.4f}"
            )

        matched = predicted & expected
        incorrect = predicted - expected
        missed = expected - predicted

        true_positive += len(matched)
        false_positive += len(incorrect)
        false_negative += len(missed)

        for item in incorrect:
            all_false_positives.append((index, item))

        for item in missed:
            all_false_negatives.append((index, item))

        print(
            f"Sample {index:02d}: "
            f"Expected={len(expected)}, "
            f"Predicted={len(predicted)}, "
            f"Matched={len(matched)}"
        )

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

    total_samples = len(EVALUATION_DATASET)

    print("\nGLiNER Extended Evaluation")
    print("=" * 35)

    print("Total samples:", total_samples)
    print("Expected entities:", true_positive + false_negative)
    print("True positives:", true_positive)
    print("False positives:", false_positive)
    print("False negatives:", false_negative)

    print(f"\nPrecision: {precision * 100:.2f}%")
    print(f"Recall: {recall * 100:.2f}%")
    print(f"F1 Score: {f1 * 100:.2f}%")

    print(f"\nTotal inference time: {total_inference_time:.3f} seconds")
    print(
        "Average inference time per sample: "
        f"{total_inference_time / total_samples:.3f} seconds"
    )

    print("\nFalse Positives")
    print("-" * 35)

    if all_false_positives:
        for index, item in all_false_positives:
            print(f"Sample {index}: {item}")
    else:
        print("None")

    print("\nFalse Negatives")
    print("-" * 35)

    if all_false_negatives:
        for index, item in all_false_negatives:
            print(f"Sample {index}: {item}")
    else:
        print("None")


if __name__ == "__main__":
    evaluate()
