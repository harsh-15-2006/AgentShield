
import { describe, it, expect } from 'vitest'
import { detectSensitiveInfo } from './detectSensitiveInfo'

describe('Detection edge cases', () => {
  it('detects an email address', () => {
    const results = detectSensitiveInfo('Contact me at test@example.com')

    expect(results.some(result => result.category === 'EMAIL')).toBe(true)
  })

  it('detects an Indian mobile number', () => {
    const results = detectSensitiveInfo('Call me at 9876543210')

    expect(results.some(result => result.category === 'PHONE')).toBe(true)
  })

  it('detects an Indian mobile number with country code', () => {
    const results = detectSensitiveInfo('Call me at +91 98765 43210')

    expect(results.some(result => result.category === 'PHONE')).toBe(true)
  })

  it('does not detect an invalid mobile number', () => {
    const results = detectSensitiveInfo('Reference number: 1234567890')

    expect(results.some(result => result.category === 'PHONE')).toBe(false)
  })

  it('detects an OpenAI-style API key candidate', () => {
    const results = detectSensitiveInfo('Key: sk-12345678901234567890')

    expect(results.some(result => result.category === 'API_KEY')).toBe(true)
  })

  it('detects a GitHub-style token candidate', () => {
    const results = detectSensitiveInfo('Token: ghp_12345678901234567890')

    expect(results.some(result => result.category === 'API_KEY')).toBe(true)
  })

  it('does not detect ordinary text as sensitive information', () => {
    const results = detectSensitiveInfo('Hello, how are you today?')

    expect(results).toHaveLength(0)
  })

it('detects a six-digit Indian PIN-code candidate', () => {
  const results = detectSensitiveInfo('My PIN code is 624001')

  expect(
    results.some(result => result.category === 'PIN_CODE')
  ).toBe(true)
})


it('does not detect an ordinary six-digit reference number as a PIN code', () => {
  const results = detectSensitiveInfo('Order reference: 482731')

  expect(
    results.some(result => result.category === 'PIN_CODE')
  ).toBe(false)
})


it('detects PIN codes when labelled', () => {
  const results = detectSensitiveInfo('My PIN code is 624001')

  expect(results.some(
    result => result.category === 'PIN_CODE'
  )).toBe(true)
})

it('does not detect unlabeled six-digit reference numbers', () => {
  const results = detectSensitiveInfo('Order reference: 482731')

  expect(results.some(
    result => result.category === 'PIN_CODE'
  )).toBe(false)
})

it('returns the correct PIN code character positions', () => {
  const text = 'My PIN code is 624001'
  const results = detectSensitiveInfo(text)

  const result = results.find(
    item => item.category === 'PIN_CODE'
  )

  expect(result?.value).toBe('624001')
  expect(text.slice(result!.start, result!.end)).toBe('624001')
})

})
