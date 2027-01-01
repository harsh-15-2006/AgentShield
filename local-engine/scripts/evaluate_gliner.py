
import truststore
import time

truststore.inject_into_ssl()

from gliner import GLiNER


MODEL_NAME = "urchade/gliner_small-v2.1"

model = GLiNER.from_pretrained(MODEL_NAME)
model.to("cpu")

samples = [
    (
        "Satya Nadella is the CEO of Microsoft.",
        {("PERSON", "Satya Nadella"), ("ORGANIZATION", "Microsoft")}
    ),
    (
        "Harshini studies at Coimbatore Institute of Technology.",
        {("PERSON", "Harshini"), ("ORGANIZATION", "Coimbatore Institute of Technology")}
    ),
    (
        "Google operates in India.",
        {("ORGANIZATION", "Google"), ("LOCATION", "India")}
    ),
    (
        "Elon Musk founded SpaceX.",
        {("PERSON", "Elon Musk"), ("ORGANIZATION", "SpaceX")}
    ),
    (
        "Chennai is a major city where Infosys operates.",
        {("LOCATION", "Chennai"), ("ORGANIZATION", "Infosys")}
    ),
    (
        "The weather is pleasant today.",
        set()
    ),
    (
        "Python is a popular programming language.",
        set()
    ),
    (
        "Amazon operates in the United States.",
        {("ORGANIZATION", "Amazon"), ("LOCATION", "United States")}
    )
]

labels = ["person", "organization", "location"]

true_positive = 0
false_positive = 0
false_negative = 0

start_time = time.perf_counter()

for text, expected in samples:
    predictions = model.predict_entities(
        text,
        labels,
        threshold=0.5
    )

    predicted = set()

    for entity in predictions:
        category = entity["label"].upper()

        if category == "PERSON":
            category = "PERSON"
        elif category == "ORGANIZATION":
            category = "ORGANIZATION"
        elif category == "LOCATION":
            category = "LOCATION"

        predicted.add((category, entity["text"]))

    true_positive += len(predicted & expected)
    false_positive += len(predicted - expected)
    false_negative += len(expected - predicted)

elapsed = time.perf_counter() - start_time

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

print("\nGLiNER Evaluation Results")
print("-------------------------")
print("True Positives:", true_positive)
print("False Positives:", false_positive)
print("False Negatives:", false_negative)
print(f"Precision: {precision * 100:.2f}%")
print(f"Recall: {recall * 100:.2f}%")
print(f"F1 Score: {f1 * 100:.2f}%")
print(f"Inference Time: {elapsed:.3f} seconds")
