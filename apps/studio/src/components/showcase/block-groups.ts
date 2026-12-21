export type BlockGroupLayout = BlockGroup["layout"]

// Gallery sections, in order. List every block's folder name under exactly one
// group; `pnpm check:architecture` fails when a block is missing or listed twice.
// layout: "horizontal" shows the blocks in one row that scrolls sideways;
// "vertical" stacks them full width. Horizontal width is a CSS length per preview
// (default 24rem), capped at 85vw and the available row width. Per-block
// overrides include 3rem for the frame padding around the card.
export type BlockGroup = {
  id: string
  title: string
  blocks: string[]
} & (
  | { layout: "horizontal"; width?: string; blockWidths?: Record<string, string> }
  | { layout: "vertical" }
)

export const blockGroups: BlockGroup[] = [
  {
    id: "navigation",
    title: "Navigation",
    layout: "vertical",
    blocks: ["menu-bar", "app-header", "toolbar", "sidebar", "status-bar"],
  },
  {
    id: "data",
    title: "Data display",
    layout: "vertical",
    blocks: ["data-table", "stats", "transfer-list", "detail-inspector"],
  },
  {
    id: "forms",
    title: "Forms",
    layout: "horizontal",
    width: "39rem",
    blockWidths: { "sign-in": "27rem", "file-upload": "35rem", booking: "45rem" },
    blocks: ["sign-in", "settings-card", "file-upload", "booking"],
  },
  {
    id: "collaboration",
    title: "Collaboration",
    layout: "horizontal",
    width: "39rem",
    blockWidths: { notifications: "35rem" },
    blocks: ["chat", "notifications", "team-members"],
  },
  {
    id: "ai",
    title: "AI",
    layout: "horizontal",
    width: "45rem",
    blocks: ["agent-composer"],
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

export function blockPreviewStyle(group: BlockGroup, blockId: string) {
  if (group.layout === "vertical") return undefined
  return {
    width: group.blockWidths?.[blockId] ?? group.width ?? "24rem",
    maxWidth: "min(100%, 85vw)",
  }
}
