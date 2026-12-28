
import type { MaskMapping } from '../masking/maskSensitiveInfo'

export function restoreSensitiveInfo(
  text: string,
  mappings: MaskMapping[]
): string {
  let restoredText = text

  for (const mapping of mappings) {
    restoredText = restoredText.replaceAll(
      mapping.placeholder,
      () => mapping.originalValue
    )
  }

  return restoredText
}
