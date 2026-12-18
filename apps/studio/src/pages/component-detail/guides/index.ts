import { conversationGuides } from "./conversation"
import { feedbackGuides } from "./feedback"
import { formsGuides } from "./forms"
import { foundationsGuides } from "./foundations"
import { layoutDisplayGuides } from "./layout-display"
import { navigationGuides } from "./navigation"
import { overlaysGuides } from "./overlays"
import type { ComponentGuide } from "./types"

export type { ComponentGuide, ComponentUseCase } from "./types"

export const COMPONENT_GUIDES: Record<string, ComponentGuide> = {
  ...foundationsGuides,
  ...formsGuides,
  ...feedbackGuides,
  ...layoutDisplayGuides,
  ...navigationGuides,
  ...overlaysGuides,
  ...conversationGuides,
}

export function getComponentGuide(id: string): ComponentGuide | undefined {
  return COMPONENT_GUIDES[id]
}
