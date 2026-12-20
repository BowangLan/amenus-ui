import { defineRecipe, token, type Declaration, type Rule } from "#system/recipes/define"
import { largeRow } from "#system/recipes/sidebar"

const s = (name = "") => `[data-slot="sidebar${name ? `-${name}` : ""}"]`
const width = token("--sidebar-width")
const icon = token("--sidebar-width-icon")
const spacing = (n: number) => `calc(var(--spacing) * ${n})`
const background = token("--sidebar")
const ink = token("--sidebar-foreground")
const border = token("--sidebar-border")
const accent = token("--sidebar-accent-foreground")
const stack: Declaration[] = [
  ["display", "flex"],
  ["flex-direction", "column"],
]
const header: Declaration[] = [
  ...stack,
  ["gap", spacing(2)],
  ["padding-inline", token("--ui-sidebar-gutter")],
  ["padding-block", spacing(2)],
]
const focus: Declaration[] = [
  ["outline", "2px solid transparent"],
  ["outline-offset", "2px"],
]
const action: Declaration[] = [
  ["position", "absolute"],
  ["display", "flex"],
  ["width", spacing(5)],
  ["aspect-ratio", "1"],
  ["align-items", "center"],
  ["justify-content", "center"],
  ["padding", "0"],
  ["border-radius", token("--ui-radius-md")],
  ["color", ink],
  ["translate", "0 -50%"],
  ...focus,
]
const badge: Declaration[] = [
  ...action,
  ["pointer-events", "none"],
  ["height", spacing(5)],
  ["min-width", spacing(5)],
  ["width", "auto"],
  ["padding-inline", spacing(1)],
  ["font-size", token("--ui-text-xs")],
  ["font-weight", token("--ui-medium")],
  ["font-variant-numeric", "tabular-nums"],
  ["user-select", "none"],
]
// Center item actions and badges on the menu button's row, not the item, so they
// stay beside the button when an open submenu makes the item taller.
const rowHeight = "--_sidebar-menu-row"
const rowCenter = `calc(var(${rowHeight}, var(--ui-sidebar-row)) / 2)`
const rowSize = (size: string, height: string): Rule => ({
  selector: `${s("menu-item")}:has(> ${s("menu-button")}[data-size="${size}"])`,
  declarations: [[rowHeight, height]],
})
const desktop = "(width >= 48rem)"
const motion = "(prefers-reduced-motion: no-preference)"
const root = s()
const desktopRoot = `${root}:not([data-static], [data-mobile])`
const collapse = (variant: string) => `${root}[data-collapsible="${variant}"]`
const block = (name: string, selector: string, base: Declaration[]) =>
  [name, { selector, base }] as const
const build = (name: string, base: Declaration[]) => block(name, s(name), base)
const states: Rule[] = [
  // A menu badge that wraps a Badge or StatusBadge takes that badge's size and
  // shape instead of boxing it in the 20px count slot.
  {
    selector: `${s("menu-badge")}:has(> :is([data-slot="badge"],[data-slot="status-badge"]))`,
    declarations: [
      ["height", "auto"],
      ["padding", "0"],
    ],
  },
  rowSize("sm", token("--ui-control-sm")),
  rowSize("lg", largeRow),
  // A toolbar header is exactly as tall as the page toolbar, so its rows share the
  // toolbar's center line and its bottom edge meets the toolbar's divider.
  {
    selector: `${s("header")}[data-variant="toolbar"]`,
    declarations: [
      ["height", token("--ui-toolbar-height")],
      ["flex-shrink", "0"],
      ["justify-content", "center"],
      ["padding-block", "0"],
    ],
  },
  { selector: desktopRoot, media: desktop, declarations: [["display", "block"]] },
  { selector: s("container"), media: desktop, declarations: [["display", "flex"]] },
  {
    selector: `${s("wrapper")}:has(${root}[data-variant="inset"])`,
    declarations: [["background-color", background]],
  },
  {
    selector: `${root}[data-mobile]`,
    layer: "states",
    declarations: [
      ["width", width],
      ["padding", "0"],
      ["background-color", background],
      ["color", ink],
    ],
  },
  {
    selector: `${root}[data-mobile] > button`,
    layer: "states",
    declarations: [["display", "none"]],
  },
  { selector: `${collapse("offcanvas")} > ${s("gap")}`, declarations: [["width", "0"]] },
  { selector: `${root}[data-side="right"] > ${s("gap")}`, declarations: [["rotate", "180deg"]] },
  {
    selector: `${collapse("icon")} > :is(${s("gap")}, ${s("container")})`,
    declarations: [["width", icon]],
  },
  {
    selector: `${collapse("icon")}[data-variant="floating"] > ${s("gap")}`,
    declarations: [["width", "calc(var(--sidebar-width-icon) + var(--spacing) * 4)"]],
  },
  {
    selector: `${collapse("icon")}[data-variant="floating"] > ${s("container")}`,
    declarations: [["width", "calc(var(--sidebar-width-icon) + var(--spacing) * 4 + 2px)"]],
  },
  { selector: `${s("container")}[data-side="left"]`, declarations: [["left", "0"]] },
  { selector: `${s("container")}[data-side="right"]`, declarations: [["right", "0"]] },
  {
    selector: `${collapse("offcanvas")} > ${s("container")}[data-side="left"]`,
    declarations: [["left", "calc(-1 * var(--sidebar-width))"]],
  },
  {
    selector: `${collapse("offcanvas")} > ${s("container")}[data-side="right"]`,
    declarations: [["right", "calc(-1 * var(--sidebar-width))"]],
  },
  {
    selector: `${root}[data-variant="sidebar"][data-side="left"] > ${s("container")}`,
    declarations: [["border-right", "1px solid var(--border)"]],
  },
  {
    selector: `${root}[data-variant="sidebar"][data-side="right"] > ${s("container")}`,
    declarations: [["border-left", "1px solid var(--border)"]],
  },
  {
    selector: `${root}[data-variant="floating"] > ${s("container")}`,
    declarations: [["padding", spacing(2)]],
  },
  {
    selector: `${root}[data-variant="floating"] ${s("inner")}`,
    declarations: [
      ["border-radius", token("--radius")],
      [
        "box-shadow",
        `0 0 0 1px ${border}, 0 1px 3px 0 rgb(0 0 0 / .1), 0 1px 2px -1px rgb(0 0 0 / .1)`,
      ],
    ],
  },
  // A static floating sidebar is its own card: the same edge and lift as the
  // floating container, without the fixed-position gutter.
  {
    selector: `${root}[data-static][data-variant="floating"]`,
    declarations: [
      ["overflow", "hidden"],
      ["border-radius", token("--radius")],
      [
        "box-shadow",
        `0 0 0 1px ${border}, 0 1px 3px 0 rgb(0 0 0 / .1), 0 1px 2px -1px rgb(0 0 0 / .1)`,
      ],
    ],
  },
  {
    selector: `${root}[data-variant="inset"] ~ ${s("inset")}`,
    media: desktop,
    declarations: [
      ["margin", token("--ui-sidebar-inset")],
      ["margin-inline-start", "0"],
      ["border", "var(--ui-sidebar-border) solid var(--ui-content-border)"],
      ["border-radius", token("--ui-sidebar-radius")],
      ["box-shadow", token("--ui-sidebar-shadow")],
    ],
  },
  {
    selector: `${root}[data-variant="inset"][data-state="collapsed"] ~ ${s("inset")}`,
    media: desktop,
    declarations: [["margin-inline-start", token("--ui-sidebar-inset")]],
  },
  {
    selector: `${collapse("icon")} :is(${s("header")},${s("footer")},${s("group")})`,
    declarations: [["padding-inline", spacing(2)]],
  },
  { selector: `${collapse("icon")} ${s("content")}`, declarations: [["overflow", "hidden"]] },
  {
    selector: `${collapse("icon")} ${s("group-label")}`,
    declarations: [
      ["margin-block-start", "calc(-1 * var(--ui-sidebar-row))"],
      ["opacity", "0"],
    ],
  },
  {
    selector: `${collapse("icon")} :is(${s("group-action")},${s("menu-action")},${s("menu-badge")})`,
    declarations: [["display", "none"]],
  },
  {
    selector: `:is(${s("group-label")},${s("group-action")},${s("menu-action")}) > svg`,
    declarations: [
      ["width", spacing(4)],
      ["height", spacing(4)],
      ["flex-shrink", "0"],
    ],
  },
  {
    selector: `:is(${s("group-label")},${s("group-action")},${s("menu-action")}):focus-visible`,
    declarations: [["box-shadow", "0 0 0 2px var(--sidebar-ring)"]],
  },
  {
    selector: `:is(${s("group-action")},${s("menu-action")}):hover`,
    media: "(hover: hover)",
    declarations: [
      ["background-color", token("--ui-sidebar-hover")],
      ["color", accent],
    ],
  },
  {
    selector: `:is(${s("group-action")},${s("menu-action")})::after`,
    media: "(width < 48rem)",
    declarations: [
      ["position", "absolute"],
      ["inset", "calc(var(--spacing) * -2)"],
      ["content", '""'],
    ],
  },
  {
    selector: `${s("menu-action")}[data-show-on-hover]`,
    media: desktop,
    declarations: [["opacity", "0"]],
  },
  {
    selector: `${s("menu-item")}:focus-within ${s("menu-action")}[data-show-on-hover], ${s("menu-action")}[aria-expanded="true"]`,
    declarations: [["opacity", "1"]],
  },
  {
    selector: `${s("menu-item")}:hover ${s("menu-action")}[data-show-on-hover]`,
    media: "(hover: hover)",
    declarations: [["opacity", "1"]],
  },
  {
    selector: `${s("menu-button")}[data-active] ~ :is(${s("menu-badge")},${s("menu-action")}[data-show-on-hover])`,
    declarations: [["color", accent]],
  },
  {
    selector: `${s("menu-button")}:hover ~ :is(${s("menu-badge")},${s("menu-action")})`,
    media: "(hover: hover)",
    declarations: [["color", accent]],
  },
  {
    selector: s("gap"),
    media: motion,
    declarations: [["transition", "width .2s var(--ui-ease-overlay)"]],
  },
  {
    selector: s("container"),
    media: motion,
    declarations: [
      [
        "transition",
        "left .2s var(--ui-ease-overlay), right .2s var(--ui-ease-overlay), width .2s var(--ui-ease-overlay)",
      ],
    ],
  },
  {
    selector: s("group-label"),
    media: motion,
    declarations: [
      ["transition", "margin .2s var(--ui-ease-overlay), opacity .2s var(--ui-ease-overlay)"],
    ],
  },
  {
    selector: `${s("group-action")},${s("menu-action")}`,
    media: motion,
    declarations: [
      ["transition", "transform .2s var(--ui-ease-overlay), translate .2s var(--ui-ease-overlay)"],
    ],
  },
  { selector: s("rail"), media: "(width >= 40rem)", declarations: [["display", "flex"]] },
  {
    selector: s("rail"),
    media: motion,
    declarations: [
      ["transition", "left .2s var(--ui-ease-overlay), right .2s var(--ui-ease-overlay)"],
    ],
  },
  {
    selector: `${root}[data-side="left"] ${s("rail")}`,
    declarations: [
      ["right", "calc(var(--spacing) * -4)"],
      ["cursor", "w-resize"],
    ],
  },
  {
    selector: `${root}[data-side="right"] ${s("rail")}`,
    declarations: [
      ["left", "0"],
      ["cursor", "e-resize"],
    ],
  },
  {
    selector: `${root}[data-side="left"][data-state="collapsed"] ${s("rail")}`,
    declarations: [["cursor", "e-resize"]],
  },
  {
    selector: `${root}[data-side="right"][data-state="collapsed"] ${s("rail")}`,
    declarations: [["cursor", "w-resize"]],
  },
  { selector: `${collapse("offcanvas")} ${s("rail")}`, declarations: [["translate", "0"]] },
  {
    selector: `${collapse("offcanvas")}[data-side="left"] ${s("rail")}`,
    declarations: [["right", "calc(var(--spacing) * -2)"]],
  },
  {
    selector: `${collapse("offcanvas")}[data-side="right"] ${s("rail")}`,
    declarations: [["left", "calc(var(--spacing) * -2)"]],
  },
  {
    selector: `${s("rail")}::after`,
    declarations: [
      ["position", "absolute"],
      ["inset-block", "0"],
      ["inset-inline-start", "50%"],
      ["width", "2px"],
      ["content", '""'],
    ],
  },
  { selector: `${collapse("offcanvas")} ${s("rail")}::after`, declarations: [["left", "100%"]] },
  {
    selector: `${s("rail")}:hover::after`,
    media: "(hover: hover)",
    declarations: [["background-color", border]],
  },
  {
    selector: `${collapse("offcanvas")} ${s("rail")}:hover`,
    media: "(hover: hover)",
    declarations: [["background-color", background]],
  },
]

export const sidebarShellRecipe = defineRecipe({
  slots: Object.fromEntries([
    build("wrapper", [
      ["display", "flex"],
      ["min-height", "100svh"],
      ["width", "100%"],
    ]),
    block("desktop", desktopRoot, [
      ["display", "none"],
      ["color", ink],
    ]),
    block("static", `${root}[data-static]`, [
      ...stack,
      ["height", "100%"],
      ["width", width],
      ["background-color", background],
      ["color", ink],
    ]),
    build("mobile-inner", [...stack, ["height", "100%"], ["width", "100%"]]),
    build("gap", [
      ["position", "relative"],
      ["width", width],
      ["background-color", "transparent"],
    ]),
    build("container", [
      ["position", "fixed"],
      ["inset-block", "0"],
      ["z-index", "10"],
      ["display", "none"],
      ["height", "100svh"],
      ["width", width],
    ]),
    build("inner", [
      ...stack,
      ["width", "100%"],
      ["height", "100%"],
      ["background-color", background],
    ]),
    build("inset", [
      ...stack,
      ["position", "relative"],
      ["width", "100%"],
      ["flex", "1"],
      ["background-color", token("--background")],
    ]),
    build("rail", [
      ["position", "absolute"],
      ["inset-block", "0"],
      ["z-index", "20"],
      ["display", "none"],
      ["width", spacing(4)],
      ["translate", "-50%"],
    ]),
    build("input", [
      ["width", "100%"],
      ["background-color", token("--background")],
    ]),
    build("header", header),
    build("footer", header),
    build("separator", [
      ["margin-inline", spacing(2)],
      ["width", "auto"],
      ["background-color", border],
    ]),
    build("content", [
      ...stack,
      ["min-height", "0"],
      ["flex", "1"],
      ["gap", "0"],
      // Scroll vertically only; a wide row must never shift the whole list sideways.
      ["overflow-x", "hidden"],
      ["overflow-y", "auto"],
      ["overscroll-behavior-y", "contain"],
      ["scrollbar-width", "none"],
    ]),
    build("group", [
      ...stack,
      ["position", "relative"],
      ["width", "100%"],
      ["min-width", "0"],
      ["padding-inline", token("--ui-sidebar-gutter")],
      ["padding-block", spacing(2)],
    ]),
    build("group-label", [
      ["display", "flex"],
      ["height", token("--ui-sidebar-row")],
      ["align-items", "center"],
      ["flex-shrink", "0"],
      ["border-radius", token("--radius")],
      ["padding-inline", token("--ui-sidebar-start")],
      ["font-size", token("--ui-sidebar-label")],
      ["font-weight", token("--ui-medium")],
      ["color", token("--ui-sidebar-label-fg")],
      ...focus,
    ]),
    build("group-action", [
      ...action,
      ["top", "calc(var(--spacing) * 2 + var(--ui-sidebar-row) / 2)"],
      ["inset-inline-end", spacing(3)],
    ]),
    build("menu-action", [...action, ["top", rowCenter], ["inset-inline-end", token("--spacing")]]),
    build("menu-badge", [...badge, ["top", rowCenter], ["inset-inline-end", token("--spacing")]]),
    build("group-content", [
      ["width", "100%"],
      ["font-size", token("--ui-text")],
      ["line-height", token("--ui-leading")],
    ]),
    build("menu-skeleton", [
      ["display", "flex"],
      ["height", token("--ui-sidebar-row")],
      ["align-items", "center"],
      ["gap", spacing(1.5)],
      ["border-radius", token("--radius")],
      ["padding-inline", spacing(2)],
    ]),
    block("skeleton-icon", '[data-sidebar="menu-skeleton-icon"]', [
      ["width", token("--ui-sidebar-icon-size")],
      ["height", token("--ui-sidebar-icon-size")],
      ["border-radius", token("--ui-radius-md")],
    ]),
    block("skeleton-text", '[data-sidebar="menu-skeleton-text"]', [
      ["height", spacing(4)],
      ["max-width", token("--skeleton-width")],
      ["flex", "1"],
    ]),
  ]),
  variants: {},
  defaults: {},
  states,
})
