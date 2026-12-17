import type { CategoryId, ShowcaseItem } from "./showcase-card"
import type { ComponentGuide } from "./guides/types"

interface CategoryBundle {
  items: ShowcaseItem[]
  guides: Record<string, ComponentGuide>
}

const loaders: Record<CategoryId, () => Promise<CategoryBundle>> = {
  foundations: async () => {
    const [{ foundationsItems }, { foundationsGuides }] = await Promise.all([
      import("./foundations"),
      import("./guides/foundations"),
    ])
    return { items: foundationsItems, guides: foundationsGuides }
  },
  forms: async () => {
    const [{ formsItems }, { formsGuides }] = await Promise.all([
      import("./forms"),
      import("./guides/forms"),
    ])
    return { items: formsItems, guides: formsGuides }
  },
  feedback: async () => {
    const [{ feedbackItems }, { feedbackGuides }] = await Promise.all([
      import("./feedback"),
      import("./guides/feedback"),
    ])
    return { items: feedbackItems, guides: feedbackGuides }
  },
  layout: async () => {
    const [{ layoutItems }, { layoutDisplayGuides }] = await Promise.all([
      import("./layout-display"),
      import("./guides/layout-display"),
    ])
    return { items: layoutItems, guides: layoutDisplayGuides }
  },
  navigation: async () => {
    const [{ navigationItems }, { navigationGuides }] = await Promise.all([
      import("./navigation"),
      import("./guides/navigation"),
    ])
    return { items: navigationItems, guides: navigationGuides }
  },
  overlays: async () => {
    const [{ overlaysItems }, { overlaysGuides }] = await Promise.all([
      import("./overlays"),
      import("./guides/overlays"),
    ])
    return { items: overlaysItems, guides: overlaysGuides }
  },
  conversation: async () => {
    const [{ conversationItems }, { conversationGuides }] = await Promise.all([
      import("./conversation"),
      import("./guides/conversation"),
    ])
    return { items: conversationItems, guides: conversationGuides }
  },
}

const resolvedByCategory = new Map<CategoryId, CategoryBundle>()
const pendingByCategory = new Map<CategoryId, Promise<CategoryBundle>>()

export function registerCategorySync(category: CategoryId, bundle: CategoryBundle) {
  resolvedByCategory.set(category, bundle)
}

export function getLoadedCategoryItem(
  category: CategoryId,
  id: string,
): { item: ShowcaseItem; guide?: ComponentGuide } | undefined {
  const bundle = resolvedByCategory.get(category)
  if (!bundle) return undefined
  const item = bundle.items.find((entry) => entry.id === id)
  if (!item) return undefined
  return { item, guide: bundle.guides[id] }
}

export function loadCategoryBundle(category: CategoryId): Promise<CategoryBundle> {
  const cached = resolvedByCategory.get(category)
  if (cached) return Promise.resolve(cached)
  let pending = pendingByCategory.get(category)
  if (!pending) {
    pending = loaders[category]().then((bundle) => {
      resolvedByCategory.set(category, bundle)
      return bundle
    })
    pendingByCategory.set(category, pending)
  }
  return pending
}
