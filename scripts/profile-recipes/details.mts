import type { Recipe } from "../profile-compiler.mts"

const intents = ["accent", "success", "warning", "danger"] as const
const choices = ':is([data-slot="checkbox"], [data-slot="radio-group-item"])'
const sidebarItem = ':is([data-slot="sidebar-menu-button"], [data-slot="sidebar-menu-sub-button"])'
const tableCell = '[data-slot="table-body"] [data-slot="table-cell"]'

// Rebind aliases on the control itself. Inherited custom properties have
// already resolved their var() references at the profile root.
function controlSize(size: "xs" | "sm" | "lg") {
  const selector = `.ui-control-${size}`
  const path = `control.sizes.${size}` as const
  return [
    {
      selector,
      declarations: {
        "--control-radius": `$${path}.controlRadius`,
        "--ui-control-text": `$${path}.fontSize`,
        "--ui-field-text": `$${path}.fontSize`,
        "--ui-picker-text": `$${path}.fontSize`,
        "--ui-field-icon": `$${path}.fieldIconSize`,
      },
    },
    {
      selector,
      declarations: {
        "--ui-control-text": `$${path}.controlFontSize`,
        "--ui-control-leading": `$${path}.lineHeight`,
        "--ui-control-gutter": `$${path}.paddingInline`,
        "--ui-control-gap": `$${path}.gap`,
        "--ui-field-gutter": `$${path}.fieldPaddingInline`,
        "--ui-picker-gutter": `$${path}.fieldPaddingInline`,
        "--ui-field-radius": `$${path}.radius`,
        "--ui-picker-radius": `$${path}.radius`,
        "--ui-action-radius": `$${path}.radius`,
      },
    },
    {
      selector,
      when: { [`${path}.radiusSource`]: "picker" },
      declarations: {
        "--ui-toggle-radius": "var(--ui-picker-radius)",
        "--ui-popup-trigger-radius": "var(--ui-picker-radius)",
        "--ui-button-group-radius": "var(--ui-picker-radius)",
      },
    },
  ] as const
}

export const details: readonly Recipe[] = [
  ...(["neutral", ...intents] as const).map(
    (intent) =>
      ({
        selector: `.ui-${intent}`,
        declarations: { "--intent-border": `$intent.${intent}.border` },
      }) as const,
  ),
  {
    selector: [choices, "&[data-checked]"],
    declarations: { "--ui-choice-hover": "$choice.checked.hoverBorder" },
  },
  ...(["hover", "active"] as const).map(
    (state) =>
      ({
        selector: [choices, "&:not([data-checked], [data-disabled])", `&:${state}`],
        declarations: {
          "background-color": `rgb(from var(--choice-tint) r g b / calc(alpha * $choice.unchecked.${state}TintMultiplier))`,
        },
      }) as const,
  ),
  {
    selector: '[data-slot="questionnaire-choice"]:not([data-checked]) > .ui-choice-indicator',
    declarations: { "border-color": "$questionnaire.uncheckedIndicatorBorder" },
  },
  {
    selector: ".ui-button:not(.ui-outline)",
    declarations: { "border-width": "$button.nonOutlineBorderWidth" },
  },
  {
    selector: ".ui-button.ui-ghost:hover",
    declarations: { color: "var(--intent-ink, $button.ghost.hover.inkFallback)" },
  },
  {
    selector: ".ui-button:is(.ui-solid, .ui-soft)",
    declarations: { "background-clip": "$button.filledClip" },
  },
  {
    selector: ".ui-button.ui-solid:not(.ui-neutral, .ui-danger, .ui-success, .ui-warning)",
    declarations: { "box-shadow": "$button.solidAccentShadow" },
  },
  {
    selector:
      ':is(.ui-entry, .ui-field-group, .ui-picker):not(:hover, :focus-within, [aria-invalid="true"], :has([aria-invalid="true"]))',
    declarations: { "border-color": "$field.restBorder" },
  },
  {
    selector: ':is(.ui-tab, .ui-toggle):not([data-active], [aria-pressed="true"])',
    declarations: { color: "$selection.idleForeground" },
  },
  {
    selector: ':is(.ui-tab[data-active], .ui-toggle[aria-pressed="true"]):hover',
    declarations: {
      "background-color": "var(--intent-highlight, $selection.selectedHoverFallback)",
    },
  },
  {
    selector:
      ':is(.ui-button.ui-ghost, .ui-button.ui-outline, .ui-button.ui-soft, .ui-toggle, .ui-tab, .ui-picker):active:not(:disabled, [aria-disabled="true"])',
    declarations: {
      "--pressed-tint":
        "rgb(from var(--intent-tint) r g b / calc(alpha * $secondaryPress.tintMultiplier))",
      "background-color": "var(--pressed-tint, $secondaryPress.backgroundFallback)",
      "--ui-feedback-duration": "$secondaryPress.duration",
    },
  },
  {
    selector: ":is(.ui-item, .ui-interactive-row):active",
    declarations: { "--ui-row-hover": "$row.pressedBackground" },
  },
  {
    selector: ".ui-toolbar-item:active",
    declarations: { "--accent": "$toolbar.pressedAccent" },
  },
  {
    selector: [sidebarItem, "&:not([data-active])"],
    declarations: { "--sidebar-accent-foreground": "$sidebar.item.idleAccentForeground" },
  },
  {
    selector: [sidebarItem, "&:active"],
    declarations: { "--ui-sidebar-hover": "$sidebar.item.pressedBackground" },
  },
  {
    selector: [sidebarItem, "&[data-active]:is(:hover, :active)"],
    when: { "sidebar.item.selectedFeedback": "layered" },
    declarations: {
      "--sidebar-accent": "var(--ui-sidebar-hover)",
      "background-image": "linear-gradient(var(--accent), var(--accent))",
    },
  },
  ...controlSize("xs"),
  ...controlSize("sm"),
  ...controlSize("lg"),
  {
    selector: ".ui-picker",
    declarations: { "line-height": "$picker.lineHeight" },
  },
  {
    selector: '[data-slot="dropdown-menu-group"]',
    when: { "dropdown.group.layout": "stack" },
    declarations: { display: "flex", "flex-direction": "column", "row-gap": "$dropdown.group.gap" },
  },
  {
    selector: '[data-slot="dropdown-menu-label"]',
    declarations: {
      "padding-block": "$dropdown.label.paddingBlock",
      "margin-block": "$dropdown.label.marginBlock",
      "line-height": "$dropdown.label.lineHeight",
    },
  },
  {
    selector: ".ui-badge",
    declarations: {
      "border-radius": "$badge.radius",
      gap: "$badge.gap",
      "padding-inline": "$badge.paddingInline",
      "font-size": "$badge.fontSize",
      "line-height": "$badge.lineHeight",
      "font-weight": "$badge.fontWeight",
    },
  },
  {
    selector: [".ui-badge", "&:not(.ui-outline)"],
    declarations: { "border-width": "$badge.nonOutlineBorderWidth" },
  },
  ...(["default", ...intents] as const).map(
    (intent) =>
      ({
        selector: [".ui-badge", "&.ui-soft", ...(intent === "default" ? [] : [`&.ui-${intent}`])],
        declarations: {
          "--intent-tint": `$badge.soft.${intent}.background`,
          "--intent-ink": `$badge.soft.${intent}.foreground`,
        },
      }) as const,
  ),
  {
    selector: '[data-slot="sidebar"][data-variant="inset"] [data-slot="sidebar-inner"]',
    declarations: { "box-shadow": "inset -$sidebar.inset.edgeWidth 0 $sidebar.inset.edgeColor" },
  },
  {
    selector:
      '[data-slot="sidebar"][data-variant="inset"][data-side="right"] [data-slot="sidebar-inner"]',
    declarations: { "box-shadow": "inset $sidebar.inset.edgeWidth 0 $sidebar.inset.edgeColor" },
  },
  {
    selector: '[data-slot="sidebar-menu-button"] > svg:first-child',
    declarations: {
      "margin-inline": "$sidebar.leadingIcon.marginInline",
      "stroke-width": "$sidebar.leadingIcon.strokeWidth",
    },
  },
  {
    selector: '[data-slot="table-head"]',
    declarations: {
      background: "$table.header.background",
      color: "$table.header.foreground",
      "font-weight": "$table.header.fontWeight",
      "border-radius": "$table.header.radius",
      "box-shadow": "inset 0 -$table.grid.width $table.grid.color",
    },
  },
  {
    selector: '[data-slot="table-head"], [data-slot="table-cell"]',
    declarations: { "padding-inline": "$table.paddingInline" },
  },
  {
    selector: tableCell,
    declarations: { "border-color": "$table.grid.color" },
  },
  {
    selector: [tableCell, "&:not(:last-child)"],
    declarations: { "border-inline-end-width": "$table.grid.width" },
  },
  { selector: ".ui-switch", declarations: { "--_switch-inset": "$switch.inset" } },
  {
    selector: [".ui-switch", "&[data-unchecked]"],
    declarations: { "background-color": "$switch.uncheckedTrack" },
  },
  {
    selector: [".ui-switch", "&[data-checked]"],
    declarations: { "--ui-switch-thumb": "$switch.checkedThumb" },
  },
  {
    selector: ".ui-incoming > .ui-bubble-content",
    when: { "message.incoming.appearance": "flush" },
    declarations: { "padding-inline": "0", background: "transparent" },
  },
]
