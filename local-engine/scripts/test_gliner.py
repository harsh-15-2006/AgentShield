
import truststore

truststore.inject_into_ssl()

from gliner import GLiNER


MODEL_NAME = "urchade/gliner_small-v2.1"

print("Loading GLiNER model...")

model = GLiNER.from_pretrained(MODEL_NAME)
model.to("cpu")

print("Model loaded successfully!")

text = (
    "Harshini studies at Coimbatore Institute of Technology. "
    "Satya Nadella is the CEO of Microsoft. "
    "I live in Chennai."
)

labels = [
    "person",
    "organization",
    "location"
]

entities = model.predict_entities(
    text,
    labels,
    threshold=0.5
)

print("\nGLiNER Detection Results")

for entity in entities:
    print({
        "value": entity["text"],
        "category": entity["label"],
        "start": entity["start"],
        "end": entity["end"],
        "score": round(entity["score"], 4)
    })
