
from typing import Literal

from pydantic import BaseModel, Field


class DetectionRequest(BaseModel):
    text: str = Field(min_length=1, max_length=50000)


class DetectionItem(BaseModel):
    category: str
    value: str
    start: int
    end: int
    confidence: float = Field(ge=0.0, le=1.0)
    source: Literal["rule", "ner", "llm"]


class DetectionResponse(BaseModel):
    detections: list[DetectionItem]
