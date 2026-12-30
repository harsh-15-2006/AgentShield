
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

it('does not restore placeholders from another session', () => {
  const text = '[AS_session1_EMAIL_1]'

  const mappings = [
    {
      placeholder: '[AS_session2_EMAIL_1]',
      originalValue: 'test@example.com',
      category: 'EMAIL' as const
    }
  ]

  expect(restoreSensitiveInfo(text, mappings)).toBe(text)
})

})
