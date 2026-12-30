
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
})
