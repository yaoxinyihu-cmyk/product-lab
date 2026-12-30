export type PersonaId = 'sassy' | 'worker' | 'boss' | 'tea' | 'elder' | 'cool'

export interface Persona {
  id: PersonaId
  emoji: string
  name: string
  subtitle: string
  description: string
  accent: string
}

export interface MemeResult {
  id: string
  caption: string
  template: string
  dataUrl: string
}

export interface CaptionRequest {
  petName: string
  persona: PersonaId
  image: File
}
