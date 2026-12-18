import type { ReactNode } from "react"

export interface ComponentUseCase {
  title: string
  description: string
  preview: () => ReactNode
  code: string
}

export interface ComponentGuide {
  summary: string
  anatomyPreview?: () => ReactNode
  useCases: ComponentUseCase[]
}
