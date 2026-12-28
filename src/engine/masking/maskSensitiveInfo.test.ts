
import { describe, expect, it } from 'vitest'
import { detectSensitiveInfo } from '../detection/detectSensitiveInfo'
import { maskSensitiveInfo } from './maskSensitiveInfo'

describe('maskSensitiveInfo', () => {
  it('masks email addresses', () => {
    const text = 'Contact me at test@example.com'

    const result = maskSensitiveInfo(
      text,
      detectSensitiveInfo(text)
    )

    expect(result.maskedText).toBe(
      'Contact me at [EMAIL_1]'
    )
  })

  it('masks phone numbers', () => {
    const text = 'Call me at +91 98765 43210'

    const result = maskSensitiveInfo(
      text,
      detectSensitiveInfo(text)
    )

    expect(result.maskedText).toBe(
      'Call me at [PHONE_1]'
    )
  })

  it('assigns different placeholders to multiple values', () => {
    const text = 'test@example.com and hello@example.org'

    const result = maskSensitiveInfo(
      text,
      detectSensitiveInfo(text)
    )

    expect(result.maskedText).toBe(
      '[EMAIL_1] and [EMAIL_2]'
    )
  })

  it('preserves text without sensitive information', () => {
    const text = 'Hello, how are you?'

    const result = maskSensitiveInfo(
      text,
      detectSensitiveInfo(text)
    )

    expect(result.maskedText).toBe(text)
    expect(result.mappings).toHaveLength(0)
  })

  it('preserves the original values in mappings', () => {
    const text = 'test@example.com'

    const result = maskSensitiveInfo(
      text,
      detectSensitiveInfo(text)
    )

    expect(result.mappings[0].originalValue).toBe(
      'test@example.com'
    )
  })
})
