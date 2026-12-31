
import type {
  DetectionResult,
  SensitiveCategory
} from '../../types/detection'

interface DetectionPattern {
  category: SensitiveCategory
  regex: RegExp
  confidence: 'high' | 'medium'
}

const patterns: DetectionPattern[] = [
  {
    category: 'EMAIL',
    regex: /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi,
    confidence: 'high'
  },
  {
    category: 'PHONE',
    regex: /(?<!\w)(?:\+?91[\s.-]?)?[6-9]\d{4}[\s.-]?\d{5}(?!\w)/g,
    confidence: 'high'
  },
  {
    category: 'API_KEY',
    regex: /\b(?:sk-[A-Za-z0-9_-]{20,}|gh[pousr]_[A-Za-z0-9]{20,}|AIza[A-Za-z0-9_-]{30,})\b/g,
    confidence: 'high'
  }
]

export function detectSensitiveInfo(
  text: string
): DetectionResult[] {
  const detections: DetectionResult[] = []

  for (const pattern of patterns) {
    pattern.regex.lastIndex = 0

    for (const match of text.matchAll(pattern.regex)) {
      const value = match[0]
      const start = match.index

      if (start === undefined) continue

      detections.push({
        category: pattern.category,
        value,
        start,
        end: start + value.length,
        confidence: pattern.confidence
      })
    }
  }

  const pinRegex =
    /\b(?:pin(?:\s*code)?|pincode|postal\s*code|post\s*code)\b(?:\s*(?:is|:|#|-))?\s*([1-9]\d{5})\b/gi

  for (const match of text.matchAll(pinRegex)) {
    const value = match[1]
    const matchStart = match.index

    if (!value || matchStart === undefined) continue

    const start = matchStart + match[0].lastIndexOf(value)

    detections.push({
      category: 'PIN_CODE',
      value,
      start,
      end: start + value.length,
      confidence: 'medium'
    })
  }

  return detections.sort(
    (a, b) => a.start - b.start
  )
}
