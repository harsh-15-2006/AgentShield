
import { describe, expect, it } from 'vitest'
import { detectSensitiveInfo } from './detectSensitiveInfo'

describe('detectSensitiveInfo', () => {
  it('detects email addresses', () => {
    const text = 'Contact me at harshini@gmail.com'

    const results = detectSensitiveInfo(text)

    expect(results).toHaveLength(1)
    expect(results[0].category).toBe('EMAIL')
    expect(results[0].value).toBe('harshini@gmail.com')
  })

  it('detects phone numbers', () => {
    const text = 'Call me at +91 98765 43210'

    const results = detectSensitiveInfo(text)

    expect(results.some(
      result => result.category === 'PHONE'
    )).toBe(true)
  })

  it('detects supported API key patterns', () => {
    const token = 'sk-' + 'a'.repeat(24)
    const text = `My API key is ${token}`

    const results = detectSensitiveInfo(text)

    expect(results.some(
      result => result.category === 'API_KEY'
    )).toBe(true)
  })

  it('returns the correct character positions', () => {
    const text = 'Email: test@example.com'

    const results = detectSensitiveInfo(text)
    const result = results.find(
      item => item.category === 'EMAIL'
    )

    expect(result?.start).toBe(7)
    expect(result?.end).toBe(23)
  })

  it('returns an empty array when nothing is detected', () => {
    expect(
      detectSensitiveInfo('Hello, how are you?')
    ).toEqual([])
  })

  it('returns detections in text order', () => {
    const text = 'test@example.com and hello@example.org'

    const results = detectSensitiveInfo(text)

    expect(results[0].start).toBeLessThan(
      results[1].start
    )
  })
  it('detects Indian mobile numbers without country code', () => {
  const results = detectSensitiveInfo('Call 9876543210')

  expect(results.some(
    result => result.category === 'PHONE'
  )).toBe(true)
})

it('detects Indian mobile numbers with country code', () => {
  const results = detectSensitiveInfo('Call +91 98765 43210')

  expect(results.some(
    result => result.category === 'PHONE'
  )).toBe(true)
})

it('detects hyphenated Indian mobile numbers', () => {
  const results = detectSensitiveInfo('Call 98765-43210')

  expect(results.some(
    result => result.category === 'PHONE'
  )).toBe(true)
})

})
