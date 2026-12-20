// Home page sections, in order. List a block's file name (without .tsx) under its group.
// Blocks not listed here appear in a final "Other" section.
export const blockGroups: { id: string; title: string; blocks: string[] }[] = [
  { id: "navigation", title: "Navigation", blocks: ["toolbar"] },
  { id: "cards", title: "Cards", blocks: ["event-card"] },
  { id: "menus", title: "Menus", blocks: ["searchable-menu"] },
]
