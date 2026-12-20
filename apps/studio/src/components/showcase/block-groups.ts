export type BlockGroupLayout = "horizontal" | "vertical"

// Home page sections, in order. List a block's file name (without .tsx) under its group.
// Blocks not listed here appear in a final "Other" section.
// layout: "horizontal" shows the blocks in one row that scrolls sideways;
// "vertical" stacks them full width.
export type BlockGroup = {
  id: string
  title: string
  layout: BlockGroupLayout
  blocks: string[]
}

export const blockGroups: BlockGroup[] = [
  {
    id: "navigation",
    title: "Navigation",
    layout: "vertical",
    blocks: ["toolbar", "sidebar"],
  },
  { id: "cards", title: "Cards", layout: "horizontal", blocks: ["event-card"] },
  {
    id: "menus",
    title: "Menus",
    layout: "horizontal",
    blocks: ["searchable-menu"],
  },
]
