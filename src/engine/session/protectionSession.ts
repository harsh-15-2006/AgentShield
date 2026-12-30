
import type { MaskMapping } from '../masking/maskSensitiveInfo'

export interface ProtectionSession {
  maskedPrompt: string
  mappings: MaskMapping[]
}

export function createProtectionSession(
  maskedPrompt: string,
  mappings: MaskMapping[]
): ProtectionSession {
  return {
    maskedPrompt,
    mappings: [...mappings]
  }
}

export function updateProtectionSession(
  session: ProtectionSession | null,
  prompt: string
): ProtectionSession | null {
  if (!session) {
    return null
  }

  const currentPrompt = prompt.trim()

  if (
    currentPrompt === '' ||
    currentPrompt === session.maskedPrompt
  ) {
    return session
  }

  return null
}
