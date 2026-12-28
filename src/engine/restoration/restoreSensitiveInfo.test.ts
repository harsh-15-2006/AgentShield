
import { describe, expect, it } from 'vitest'
import { detectSensitiveInfo } from '../detection/detectSensitiveInfo'
import { maskSensitiveInfo } from '../masking/maskSensitiveInfo'
import { restoreSensitiveInfo } from './restoreSensitiveInfo'

describe('restoreSensitiveInfo', () => {
  it('restores original values', () => {
    const text = 'Email: test@example.com'

    const masked = maskSensitiveInfo(
      text,
      detectSensitiveInfo(text)
    )

    const restored = restoreSensitiveInfo(
      masked.maskedText,
      masked.mappings
    )

    expect(restored).toBe(text)
  })

  it('restores multiple sensitive values', () => {
    const text = 'test@example.com and hello@example.org'

    const masked = maskSensitiveInfo(
      text,
      detectSensitiveInfo(text)
    )

    const restored = restoreSensitiveInfo(
      masked.maskedText,
      masked.mappings
    )

    expect(restored).toBe(text)
  })

  it('does not modify unrelated text', () => {
    const result = restoreSensitiveInfo(
      'Hello world',
      []
    )

    expect(result).toBe('Hello world')
  })
})
