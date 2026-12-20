export type BlockGroupLayout = "horizontal" | "vertical"

// Home page sections, in order. List every block's folder name under exactly one
// group; `pnpm check:architecture` fails when a block is missing or listed twice.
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
  {
    id: "data",
    title: "Data display",
    layout: "vertical",
    blocks: ["data-table", "stats"],
  },
  {
    id: "forms",
    title: "Forms",
    layout: "horizontal",
    blocks: ["sign-in", "settings-card", "file-upload", "booking"],
  },
  {
    id: "collaboration",
    title: "Collaboration",
    layout: "horizontal",
    blocks: ["chat", "notifications", "team-members"],
  },
  {
    id: "menus",
    title: "Menus",
    layout: "horizontal",
    blocks: ["searchable-menu"],
  },
  {
    id: "marketing",
    title: "Marketing",
    layout: "vertical",
    blocks: ["pricing", "event-card"],
  },
]
