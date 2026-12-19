import type { ResolvedTokens as Tokens } from "#system/resolve"
import { defineRecipe, token } from "#system/recipes/define"

const toggle = ".ui-toggle"
const toggleGroup = '[data-slot="toggle-group"]'
const toggleItem = '[data-slot="toggle-group-item"]'
const buttonGroup = ".ui-button-group"
const buttonText = '[data-slot="button-group-text"]'
const separator = '[data-slot="button-group-separator"]'

export const controlGroupsRecipe = defineRecipe({
  slots: {
    toggle: {
      selector: toggle,
      base: [
        ["display", "inline-flex"],
        ["align-items", "center"],
        ["justify-content", "center"],
        ["font-weight", token("--ui-medium")],
        ["white-space", "nowrap"],
      ],
    },
    toggleGroup: {
      selector: toggleGroup,
      base: [
        ["display", "flex"],
        ["width", "fit-content"],
        ["flex-direction", "row"],
        ["align-items", "center"],
        ["gap", "calc(var(--spacing) * var(--gap))"],
        ["border-radius", token("--ui-toggle-radius")],
      ],
    },
    toggleItem: { selector: toggleItem, base: [["flex-shrink", "0"]] },
    buttonGroup: {
      selector: buttonGroup,
      base: [
        ["display", "flex"],
        ["width", "fit-content"],
        ["align-items", "stretch"],
      ],
    },
    buttonText: {
      selector: buttonText,
      base: [
        ["display", "flex"],
        ["align-items", "center"],
        ["border-color", token("--input")],
        ["background-color", token("--muted")],
        ["font-weight", token("--ui-medium")],
      ],
    },
    separator: {
      selector: separator,
      base: [
        ["align-self", "stretch"],
        ["background-color", token("--input")],
      ],
    },
  },
  variants: {},
  defaults: {},
  states: [
    {
      selector: `${toggle}:disabled`,
      declarations: [
        ["pointer-events", "none"],
        ["opacity", ".5"],
      ],
    },
    {
      selector: `${toggle}[aria-invalid="true"]`,
      layer: "states",
      declarations: [["border-color", token("--destructive")]],
    },
    { selector: `${toggle} svg, ${buttonText} svg`, declarations: [["pointer-events", "none"]] },
    { selector: `${toggle} svg`, declarations: [["flex-shrink", "0"]] },
    {
      selector: `${toggle}.ui-toggle-favorite`,
      layer: "states",
      declarations: [["color", token("--muted-foreground")]],
    },
    {
      selector: `${toggle}.ui-toggle-star`,
      layer: "states",
      declarations: [["color", token("--icon")]],
    },
    {
      selector: `${toggle}.ui-toggle-favorite[aria-pressed="true"]`,
      layer: "states",
      declarations: [["color", token("--destructive")]],
    },
    {
      selector: `${toggle}.ui-toggle-star[aria-pressed="true"]`,
      layer: "states",
      declarations: [["color", token("--warning")]],
    },
    {
      selector: `${toggle}:is(.ui-toggle-star, .ui-toggle-favorite)[aria-pressed="true"] svg`,
      layer: "states",
      declarations: [["fill", "currentColor"]],
    },
    {
      selector: `${toggleGroup}:is([data-vertical], [data-orientation="vertical"])`,
      declarations: [
        ["flex-direction", "column"],
        ["align-items", "stretch"],
      ],
    },
    { selector: `${toggleItem}:is(:focus, :focus-visible)`, declarations: [["z-index", "10"]] },
    {
      selector: `${buttonGroup}[data-orientation="vertical"]`,
      declarations: [["flex-direction", "column"]],
    },
    {
      selector: `${buttonGroup} > :focus-visible`,
      declarations: [
        ["position", "relative"],
        ["z-index", "10"],
      ],
    },
    {
      selector: `${buttonGroup}:has(> [data-slot="button-group"])`,
      declarations: [["gap", "calc(var(--spacing) * 2)"]],
    },
    {
      selector: `${buttonGroup} > [data-slot="select-trigger"]:not([class*="w-"])`,
      declarations: [["width", "fit-content"]],
    },
    { selector: `${buttonGroup} > input`, declarations: [["flex", "1"]] },
    {
      selector: `${separator}:is([data-horizontal], [data-orientation="horizontal"])`,
      declarations: [["width", "auto"]],
    },
    {
      selector: `${separator}:is([data-vertical], [data-orientation="vertical"])`,
      declarations: [["height", "auto"]],
    },
    ...(["horizontal", "vertical"] as const).flatMap((orientation) => {
      const axis = orientation === "horizontal"
      const group = `:is(${buttonGroup}, ${toggleGroup}[data-spacing="0"])[data-orientation="${orientation}"]`
      return [
        {
          selector: `${group} > [data-slot]:has(~ [data-slot])`,
          layer: "states" as const,
          declarations: [
            [axis ? "border-start-end-radius" : "border-bottom-left-radius", "0"],
            [axis ? "border-end-end-radius" : "border-bottom-right-radius", "0"],
          ] as const,
        },
        {
          selector: `${group} > [data-slot] ~ [data-slot]`,
          layer: "states" as const,
          declarations: [
            [axis ? "border-start-start-radius" : "border-top-left-radius", "0"],
            [axis ? "border-end-start-radius" : "border-top-right-radius", "0"],
            [axis ? "border-inline-start-width" : "border-top-width", "0"],
          ] as const,
        },
        {
          selector: `${buttonGroup}[data-orientation="${orientation}"] > [data-slot]:has(+ ${separator})`,
          layer: "states" as const,
          declarations: [[axis ? "border-inline-end-width" : "border-bottom-width", "0"]] as const,
        },
      ]
    }),
  ],
})

export function renderProfileToggleAndTabs({
  tabsActive: tabs,
  toggleAppearance: toggle,
}: Pick<Tokens["components"], "tabsActive" | "toggleAppearance">) {
  const decl = (property: string, value?: string) => (value ? `${property}: ${value};` : "")
  return `
  ${
    tabs
      ? `
  [data-slot="tabs-list"][data-variant="default"] .ui-tab {
    ${tabs.strokeWidth ? `border: ${tabs.strokeWidth} solid transparent;` : ""}
    ${decl("font-weight", tabs.weight)}
  }
  [data-slot="tabs-list"][data-variant="default"] .ui-tab[data-active] {
    ${decl("background-color", tabs.fill)}
    ${decl("box-shadow", tabs.shadow)}
    ${decl("border-color", tabs.strokeColor)}
    ${decl("font-weight", tabs.activeWeight)}
  }`
      : ""
  }
  ${
    toggle
      ? `
  ${toggle.compactRadius ? `.ui-toggle.ui-control-sm { border-radius: ${toggle.compactRadius}; }` : ""}
  ${
    toggle.defaultOutlineStroke
      ? `.ui-toggle-outline.ui-control-default:not([data-spacing="0"]) {
    border-width: 0;
    box-shadow: inset 0 0 0 ${toggle.defaultOutlineStroke} var(--input);
  }`
      : ""
  }
  .ui-toggle[aria-pressed="true"] {
    ${toggle.pressedFill ? `background-color: var(--intent-tint, ${toggle.pressedFill});` : ""}
    ${toggle.pressedInk ? `color: var(--intent-ink, ${toggle.pressedInk});` : ""}
  }`
      : ""
  }
  `
}
