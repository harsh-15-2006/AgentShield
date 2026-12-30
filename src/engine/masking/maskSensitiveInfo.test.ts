
import { describe, expect, it } from 'vitest'
import { detectSensitiveInfo } from '../detection/detectSensitiveInfo'
import { maskSensitiveInfo } from './maskSensitiveInfo'

describe('maskSensitiveInfo', () => {
  it('masks email addresses', () => {
    const text = 'Contact me at test@example.com'

    const result = maskSensitiveInfo(text, detectSensitiveInfo(text))

    expect(result.maskedText).toMatch(
      /^Contact me at \[AS_[a-f0-9]+_EMAIL_1\]$/
    )
  })

  it('masks phone numbers', () => {
    const text = 'Call me at +91 98765 43210'

    const result = maskSensitiveInfo(text, detectSensitiveInfo(text))

    expect(result.maskedText).toMatch(
      /^Call me at \[AS_[a-f0-9]+_PHONE_1\]$/
    )
  })

  it('assigns different placeholders to multiple values', () => {
    const text = 'test@example.com and hello@example.org'

    const result = maskSensitiveInfo(text, detectSensitiveInfo(text))

    expect(result.mappings).toHaveLength(2)
    expect(result.mappings[0].placeholder).not.toBe(
      result.mappings[1].placeholder
    )
    expect(result.mappings.every(mapping =>
      mapping.placeholder.startsWith('[AS_')
    )).toBe(true)
  })

  it('generates different identifiers for separate masking operations', () => {
    const text = 'test@example.com'
    const detections = detectSensitiveInfo(text)

    const first = maskSensitiveInfo(text, detections)
    const second = maskSensitiveInfo(text, detections)

    expect(first.mappings[0].placeholder).not.toBe(
      second.mappings[0].placeholder
    )
  })

  it('preserves text without sensitive information', () => {
    const text = 'Hello, how are you?'

    const result = maskSensitiveInfo(text, detectSensitiveInfo(text))

    expect(result.maskedText).toBe(text)
    expect(result.mappings).toHaveLength(0)
  })

  it('preserves original values in mappings', () => {
    const text = 'test@example.com'

    const result = maskSensitiveInfo(text, detectSensitiveInfo(text))

    expect(result.mappings[0].originalValue).toBe(
      'test@example.com'
    )
  })

it('preserves user-written placeholder-like text', () => {
  const text = 'My reference is [EMAIL_1], contact test@example.com'

  const result = maskSensitiveInfo(
    text,
    detectSensitiveInfo(text)
  )

  expect(result.maskedText).toContain('[EMAIL_1]')
  expect(result.maskedText).toContain('My reference is [EMAIL_1]')
  expect(result.maskedText).not.toContain('test@example.com')
})

})
