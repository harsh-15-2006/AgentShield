
import type { DetectionResult } from '../../types/detection'

export interface MaskMapping {
  placeholder: string
  originalValue: string
  category: DetectionResult['category']
}

export interface MaskResult {
  maskedText: string
  mappings: MaskMapping[]
}

export function maskSensitiveInfo(
  text: string,
  detections: DetectionResult[]
): MaskResult {
  const sorted = [...detections].sort(
    (a, b) => a.start - b.start
  )

  const mappings: MaskMapping[] = []
  let maskedText = ''
  let cursor = 0
  const counters: Record<string, number> = {}

  const sessionId = crypto.randomUUID().replaceAll('-', '')

  for (const detection of sorted) {
    if (
      detection.start < cursor ||
      detection.start < 0 ||
      detection.end > text.length ||
      detection.start >= detection.end ||
      text.slice(detection.start, detection.end) !== detection.value
    ) {
      continue
    }

    const category = detection.category

    counters[category] = (counters[category] || 0) + 1

    const placeholder =
      `[AS_${sessionId}_${category}_${counters[category]}]`

    maskedText += text.slice(cursor, detection.start)
    maskedText += placeholder

    mappings.push({
      placeholder,
      originalValue: detection.value,
      category
    })

    cursor = detection.end
  }

  maskedText += text.slice(cursor)

  return {
    maskedText,
    mappings
  }
}
