import type { ResolvedTokens as Tokens } from "#system/resolve"
import { defineRecipe, token } from "#system/recipes/define"
import { renderOrdinaryMenuItem, renderProfileMenuItem } from "#system/recipes/menu-item"

const gutter = token("--ui-menu-item-gutter")
const muted = token("--muted-foreground")
const compactText = [
  ["font-size", token("--ui-text-xs")],
  ["line-height", token("--ui-text-xs-leading")],
  ["color", muted],
] as const

export const menuSurfaceRecipe = defineRecipe({
  slots: {
    popup: {
      selector: ".ui-menu",
      base: [
        ["max-width", token("--available-width")],
        ["border-radius", token("--ui-popup-radius")],
        ["background-color", token("--ui-menu-surface")],
        ["backdrop-filter", token("--ui-menu-filter")],
        ["--tw-shadow", token("--ui-menu-shadow")],
        [
          "box-shadow",
          "var(--tw-inset-shadow, 0 0 transparent), var(--tw-inset-ring-shadow, 0 0 transparent), var(--tw-ring-offset-shadow, 0 0 transparent), var(--tw-ring-shadow, 0 0 transparent), var(--tw-shadow)",
        ],
      ],
    },
    actionPopup: {
      selector: ".ui-action-menu",
      base: [
        ["min-width", "min(var(--ui-menu-width), var(--available-width))"],
        ["padding", token("--ui-menu-padding")],
      ],
    },
    label: {
      selector: ".ui-menu-label, [cmdk-group-heading]",
      base: [
        ...compactText,
        ["padding-block", token("--spacing")],
        ["padding-inline", gutter],
        ["font-weight", token("--ui-medium")],
      ],
    },
    shortcut: {
      selector: ".ui-menu-shortcut",
      base: [...compactText, ["margin-inline-start", "auto"], ["letter-spacing", "normal"]],
    },
    list: {
      selector: ".ui-menu-list",
      base: [
        ["padding", token("--ui-menu-padding")],
        ["scroll-padding-block", token("--ui-menu-gutter")],
      ],
    },
    empty: {
      selector: ".ui-menu-empty",
      base: [
        ["padding", `calc(var(--spacing) * 6) ${gutter}`],
        ["text-align", "center"],
        ["font-size", token("--ui-text")],
        ["line-height", token("--ui-leading")],
        ["color", muted],
      ],
    },
    divider: {
      selector: ".ui-menu-divider",
      base: [
        ["height", token("--ui-content-border-width")],
        ["margin", token("--ui-menu-divider-margin")],
        ["background-color", token("--ui-content-border")],
      ],
    },
  },
  variants: {},
  defaults: {},
  states: [
    {
      selector:
        '.ui-action-menu:is([data-slot="dropdown-menu-content"],[data-slot="menubar-content"])',
      declarations: [["width", token("--anchor-width")]],
    },
    {
      selector: '.ui-menu-label[data-inset="true"]',
      declarations: [
        [
          "padding-inline-start",
          `calc(${gutter} + var(--ui-menu-indicator) + var(--ui-menu-choice-gap, var(--ui-menu-item-gap)))`,
        ],
      ],
    },
  ],
})

export function renderProfileMenuSurface(m: Tokens["components"]["actionMenu"]) {
  const { surface, divider, label, motion, submenu } = m
  const look = m.appearance ?? {}
  const custom = surface.mode === "custom"
  const bg = custom ? surface.background : "var(--popover)"
  const fg = custom ? surface.foreground : "var(--popover-foreground)"
  const focusFg = custom ? surface.focusForeground : "var(--accent-foreground)"
  const mutedFg = custom ? surface.mutedForeground : "var(--muted-foreground)"
  const highlight = custom ? surface.highlight : "var(--accent)"
  const strokeWidth = custom ? surface.strokeWidth : "0px"
  const strokeColor = custom ? surface.strokeColor : "var(--input)"
  const radius = custom ? surface.radius : "var(--ui-popup-radius)"
  const shadow = custom ? surface.shadow : "var(--popup-shadow)"
  const dividerStroke = custom ? surface.strokeWidth : "var(--ui-content-border-width)"

  return `
  .ui-menu {
    border-radius: var(--ui-popup-radius);
    background-color: var(--ui-menu-surface);
    backdrop-filter: var(--ui-menu-filter);
    --tw-shadow: var(--_list-shadow);
    box-shadow: var(--tw-ring-shadow, 0 0 transparent), var(--tw-shadow);
  }
  /* Every menu shares one item treatment: action menus, picker lists
     (.ui-menu) and command palettes (.ui-menu-scope). Only the container
     layout of .ui-action-menu differs. */
  :is(.ui-menu, .ui-menu-scope) {
    --ui-menu-highlight: ${highlight};
    --ui-menu-highlight-inset: ${m.highlightInset};
    --ui-menu-gutter: ${m.gutter};
    --ui-menu-row: ${m.rowHeight};
    --ui-menu-icon: ${m.iconSize};
    --ui-menu-indicator: ${m.iconSize};
    --ui-menu-item-gutter: ${m.itemGutter};
    --ui-menu-item-gap: var(--ui-space-inline);
    --ui-menu-padding: var(--_menu-padding);
    --ui-menu-padding-inline: var(--_menu-padding-inline);
    --ui-menu-divider-margin: ${divider.layout === "line" ? divider.margin : "0px"};
    /* Redeclared in scope so a custom surface's popup radius feeds it. */
    --ui-menu-radius: max(2px, calc(var(--ui-popup-radius) - var(--ui-menu-padding-inline) - var(--ui-menu-highlight-inset)));
    --ui-command-input-height: calc(var(--ui-menu-row) + 4px);
    ${
      custom
        ? `--ui-menu-surface: ${bg};
    --ui-menu-shadow: ${shadow};
    --ui-popup-radius: ${radius};
    --ui-popup-ring: 0px;
    --popover-foreground: ${fg};
    --accent-foreground: ${focusFg};
    --muted-foreground: ${mutedFg};`
        : ""
    }
    & :is(.ui-menu-label, [cmdk-group-heading]) {
      height: ${label.height};
      padding: ${label.paddingBlock} var(--ui-menu-item-gutter);
      font: ${look.labelWeight ?? "var(--ui-medium)"} ${look.labelSize ?? "var(--ui-text-xs)"}/${look.labelLineHeight ?? "1.5"} var(--ui-sans);
      color: var(--muted-foreground);
    }
    & .ui-menu-divider {
      height: ${divider.layout === "line" ? "1px" : divider.height};
      margin: var(--ui-menu-divider-margin);
      ${
        divider.layout === "line"
          ? `padding-top: 0; background: ${divider.color};`
          : `
      padding-top: ${divider.inset};
      background: transparent;
      &::after { content: ""; display: block; border-bottom: ${dividerStroke} solid ${divider.strokeColor}; }`
      }
    }
    & .ui-menu-shortcut {
      margin-inline-start: auto;
      font-size: var(--ui-text-xs);
      letter-spacing: normal;
      color: var(--muted-foreground);
    }
    ${renderProfileMenuItem(m)}
  }
  /* The action menu container: shadow, stroke, width, padding and motion. */
  .ui-action-menu {
    --tw-shadow: var(--_menu-shadow);
    border: ${strokeWidth} solid ${strokeColor};
    width: ${m.width};
    min-width: min(var(--ui-menu-width), var(--available-width, 100vw));
    max-width: min(var(--_menu-max), var(--available-width, 100vw));
    padding: var(--_menu-padding);
    ${look.scrollPaddingBlock ? `scroll-padding-block: ${look.scrollPaddingBlock};` : ""}
    ${look.scrollbarWidth ? `scrollbar-width: ${look.scrollbarWidth};` : ""}
    color: ${fg};
    ${
      motion.mode === "animate"
        ? `
    @media (prefers-reduced-motion: no-preference) {
      &:not(.ui-submenu) {
        transition: scale var(--ui-overlay-duration) var(--ui-ease-overlay), opacity var(--ui-overlay-duration) var(--ui-ease-overlay);
        &:is([data-starting-style], [data-ending-style]) { opacity: 0; scale: .98; }
      }
    }`
        : `
    @media (prefers-reduced-motion: no-preference) {
      &:not(.ui-submenu) {
        transition: scale ${motion.scaleDuration} ${motion.scaleEasing}, opacity ${motion.fadeDuration} ${motion.fadeEasing};
        &:is([data-starting-style], [data-ending-style]) { opacity: 0; scale: ${motion.endpointScale}; }
        &[data-ending-style] { transition-duration: ${motion.exitDuration}; }
      }
    }`
    }
    &.ui-submenu {
      --ui-menu-shadow: ${submenu.shadow};
      --tw-shadow: var(--_submenu-shadow);
      position: relative;
      &.ui-align-submenu[data-align="start"] { top: ${submenu.alignment === "firstRow" ? `calc(-1 * (var(--ui-menu-gutter) + ${strokeWidth}))` : "auto"}; }
      &.ui-join-submenu[data-side="right"] { right: ${submenu.overlap}; }
      &.ui-join-submenu[data-side="left"] { left: ${submenu.overlap}; }
    }
    ${label.layout === "flushFirst" ? "&:has(> .ui-menu-label:first-child, > :first-child > .ui-menu-label:first-child) { padding-top: 0; }" : ""}
  }
  .ui-menu-item {
    min-height: var(--ui-menu-row);
    border-radius: var(--ui-menu-radius);
    padding: var(--ui-space-detail) var(--ui-menu-item-gutter);
    gap: var(--ui-menu-item-gap);
    & svg:where(:not([class*="size-"])) { width: var(--ui-menu-icon); height: var(--ui-menu-icon); }
  }
  .ui-menu-choice-end:not([data-slot="command-item"]:has([data-slot="command-shortcut"])) { padding-inline-end: calc(var(--ui-menu-item-gutter) + var(--ui-menu-indicator) + var(--ui-menu-item-gap)); }
  .ui-menu-item[data-inset="true"], .ui-menu-label[data-inset="true"], .ui-menu-choice-start {
    padding-inline-start: calc(var(--ui-menu-item-gutter) + var(--ui-menu-indicator) + var(--ui-menu-item-gap));
  }
  `
}

/** The declarations before selector, scheme, and density serialization. */
export function renderOrdinaryMenuSurface(menu: Tokens["components"]["ordinaryMenu"]) {
  if (!menu) return ""
  return `
  .ui-submenu.ui-align-submenu:not(.ui-action-menu) {
    position: relative;
    top: ${menu.submenu.offset};
  }
  .ui-submenu.ui-align-submenu[data-slot="context-menu-sub-content"]:not(.ui-action-menu) {
    top: ${menu.submenu.contextOffset};
  }
  [data-slot="dropdown-menu-sub-content"]:not(.ui-action-menu) {
    min-width: min(${menu.submenu.dropdownMinWidth}, var(--available-width, 100vw));
  }
  ${renderOrdinaryMenuItem(menu)}
  `
}
