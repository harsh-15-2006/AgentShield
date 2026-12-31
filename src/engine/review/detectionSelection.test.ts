
import { describe, expect, it } from 'vitest'
import { preserveDetectionSelections } from './detectionSelection'

import type { DetectionResult } from '../../types/detection'

function createDetection(
  category: DetectionResult['category'],
  value: string,
  start: number
): DetectionResult {
  return {
    category,
    value,
    start,
    end: start + value.length,
    confidence: 'high'
  }
}

describe('preserveDetectionSelections', () => {
  it('preserves previously selected and deselected detections', () => {
    const previous = [
      createDetection('EMAIL', 'first@example.com', 0),
      createDetection('PHONE', '+91 98765 43210', 30)
    ]

    const next = [
      createDetection('EMAIL', 'first@example.com', 10),
      createDetection('PHONE', '+91 98765 43210', 50)
    ]

    const result = preserveDetectionSelections(
      previous,
      new Set([0]),
      next
    )

    expect(result).toEqual(new Set([0]))
  })

  it('automatically selects newly detected information', () => {
    const previous = [
      createDetection('EMAIL', 'first@example.com', 0)
    ]

    const next = [
      createDetection('EMAIL', 'first@example.com', 0),
      createDetection('PHONE', '+91 98765 43210', 30)
    ]

    const result = preserveDetectionSelections(
      previous,
      new Set([0]),
      next
    )

    expect(result).toEqual(new Set([0, 1]))
  })

  it('removes detections that no longer exist', () => {
    const previous = [
      createDetection('EMAIL', 'first@example.com', 0),
      createDetection('PHONE', '+91 98765 43210', 30)
    ]

    const next = [
      createDetection('PHONE', '+91 98765 43210', 30)
    ]

    const result = preserveDetectionSelections(
      previous,
      new Set([0]),
      next
    )

    expect(result).toEqual(new Set())
  })

  it('preserves duplicate detections by occurrence', () => {
    const previous = [
      createDetection('EMAIL', 'same@example.com', 0),
      createDetection('EMAIL', 'same@example.com', 30)
    ]

    const next = [
      createDetection('EMAIL', 'same@example.com', 10),
      createDetection('EMAIL', 'same@example.com', 50),
      createDetection('EMAIL', 'same@example.com', 90)
    ]

    const result = preserveDetectionSelections(
      previous,
      new Set([0]),
      next
    )

    expect(result).toEqual(new Set([0, 2]))
  })
})
