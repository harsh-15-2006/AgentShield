
import type { DetectionResult } from '../../types/detection'

function getDetectionKeys(
  detections: DetectionResult[]
): string[] {
  const occurrences = new Map<string, number>()

  return detections.map((detection) => {
    const baseKey = JSON.stringify([
      detection.category,
      detection.value
    ])

    const occurrence = occurrences.get(baseKey) ?? 0

    occurrences.set(baseKey, occurrence + 1)

    return JSON.stringify([baseKey, occurrence])
  })
}

export function preserveDetectionSelections(
  previousDetections: DetectionResult[],
  previousSelections: Set<number>,
  nextDetections: DetectionResult[]
): Set<number> {
  const previousKeys = getDetectionKeys(previousDetections)

  const previousSelectionMap = new Map(
    previousKeys.map((key, index) => [
      key,
      previousSelections.has(index)
    ])
  )

  const nextKeys = getDetectionKeys(nextDetections)

  return new Set(
    nextKeys.flatMap((key, index) => {
      const previousSelection = previousSelectionMap.get(key)

      if (previousSelection === undefined || previousSelection) {
        return [index]
      }

      return []
    })
  )
}
