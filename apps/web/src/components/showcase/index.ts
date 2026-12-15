import { conversationItems } from "./conversation"
import { feedbackItems } from "./feedback"
import { formsItems } from "./forms"
import { foundationsItems } from "./foundations"
import { layoutItems } from "./layout-display"
import { navigationItems } from "./navigation"
import { overlaysItems } from "./overlays"
import { CATEGORIES, type CategoryId, type ShowcaseItem } from "./showcase-card"

export { CATEGORIES, type CategoryId, type ShowcaseItem }

export const ALL_ITEMS: ShowcaseItem[] = [
  ...foundationsItems,
  ...formsItems,
  ...feedbackItems,
  ...layoutItems,
  ...navigationItems,
  ...overlaysItems,
  ...conversationItems,
]

export function getItemById(id: string): ShowcaseItem | undefined {
  return ALL_ITEMS.find((item) => item.id === id)
}

export function getCategoryLabel(category: Exclude<CategoryId, "all">): string {
  return CATEGORIES.find((c) => c.id === category)?.label ?? category
}
