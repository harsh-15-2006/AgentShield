
export type SensitiveCategory =
  | 'EMAIL'
  | 'PHONE'
  | 'API_KEY'

export interface DetectionResult {
  category: SensitiveCategory
  value: string
  start: number
  end: number
  confidence: 'high' | 'medium'
}
