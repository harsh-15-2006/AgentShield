
export type SensitiveCategory =
  | 'EMAIL'
  | 'PHONE'
  | 'API_KEY'
  | 'PIN_CODE'

export interface DetectionResult {
  category: SensitiveCategory
  value: string
  start: number
  end: number
  confidence: 'high' | 'medium'
}
