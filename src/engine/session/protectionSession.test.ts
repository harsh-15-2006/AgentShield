
import { describe, it, expect } from 'vitest'
import {
  createProtectionSession,
  updateProtectionSession
} from './protectionSession'
import type { MaskMapping } from '../masking/maskSensitiveInfo'

const mappings: MaskMapping[] = [
  {
    placeholder: '[EMAIL_1]',
    originalValue: 'alex@example.com',
    category: 'EMAIL'
  }
]

describe('protectionSession', () => {
  const maskedPrompt =
    'My email is [EMAIL_1]'

  it('should create a protection session', () => {
    const session = createProtectionSession(
      maskedPrompt,
      mappings
    )

    expect(session.maskedPrompt).toBe(maskedPrompt)
    expect(session.mappings).toEqual(mappings)
  })

  it('should preserve the session when the composer is empty', () => {
    const session = createProtectionSession(
      maskedPrompt,
      mappings
    )

    expect(
      updateProtectionSession(session, '')
    ).toBe(session)
  })

  it('should preserve the session for the same protected prompt', () => {
    const session = createProtectionSession(
      maskedPrompt,
      mappings
    )

    expect(
      updateProtectionSession(session, maskedPrompt)
    ).toBe(session)
  })

  it('should invalidate the session for a different prompt', () => {
    const session = createProtectionSession(
      maskedPrompt,
      mappings
    )

    expect(
      updateProtectionSession(session, 'Write a new email')
    ).toBeNull()
  })

  it('should return null when no session exists', () => {
    expect(
      updateProtectionSession(null, '')
    ).toBeNull()
  })
})
