import type { Recipe } from "../profile-compiler.mts"

const field = ":is(.ui-entry, .ui-picker, .ui-field-group)"
const sizedField = ':is(.ui-field, [data-slot="native-select-wrapper"])'
const search = '[data-slot="combobox-content"] > [data-slot="input-group"]'
const insetField = { "field.frame": "inset" } as const
const insetOutline = { "button.outline.frame": "inset" } as const
const button = ".ui-button"
const labeled = "&:not(.ui-control-icon)"
const outline = "&.ui-outline"
const prose = { "bubble.incoming": "prose" } as const
const sidebarButton = '[data-sidebar="menu-button"]'
const sidebarSlot = '[data-slot="sidebar-menu-button"]'
const offsetSubmenu = { "menu.submenu.alignment": "relative" } as const

export const actions: readonly Recipe[] = [
  {
    selector: sizedField + ".ui-control-xs",
    declarations: {
      "--ui-field-radius": "$field.sizes.xs.radius",
      "--ui-field-gutter": "$field.sizes.xs.paddingInline",
      "--ui-field-gap": "$field.sizes.xs.gap",
      "--ui-field-text": "$field.sizes.xs.fontSize",
      "--ui-field-icon": "$field.sizes.xs.iconSize",
      "--ui-picker-radius": "$field.sizes.xs.radius",
      "--ui-picker-gutter": "$field.sizes.xs.paddingInline",
      "--ui-picker-gap": "$field.sizes.xs.pickerGap",
      "--ui-picker-text": "$field.sizes.xs.fontSize",
    },
  },
  {
    selector: sizedField + ".ui-control-lg",
    declarations: {
      "--ui-field-gutter": "$field.sizes.lg.paddingInline",
      "--ui-field-gap": "$field.sizes.lg.gap",
      "--ui-field-text": "$field.sizes.lg.fontSize",
      "--ui-picker-gutter": "$field.sizes.lg.paddingInline",
    },
  },
  // Paint inside the field. Focus and invalid states must outrank hover,
  // without letting the controls in an open popover restyle the field.
  {
    selector: field,
    when: insetField,
    requires: ["field.strokeWidth"],
    declarations: {
      "border-width": "0",
      "box-shadow": "inset 0 0 0 $field.strokeWidth var(--input)",
    },
  },
  {
    selector: [field, "&:where(:hover:not(:disabled, :has(:disabled)))"],
    when: insetField,
    declarations: { "box-shadow": "inset 0 0 0 $field.strokeWidth var(--ui-field-hover)" },
  },
  {
    selector: [
      field,
      '&:focus-visible, &:has([data-slot="input-group-control"]:focus-visible):not(:has([popover] [data-slot="input-group-control"]:focus-visible)), &:has(> :focus-visible)',
    ],
    when: insetField,
    declarations: { "box-shadow": "inset 0 0 0 $field.strokeWidth var(--ui-field-focus)" },
  },
  {
    selector: [
      field,
      '&[aria-invalid="true"], &:has([data-slot][aria-invalid="true"]):not(:has([popover] [data-slot][aria-invalid="true"])), &:has(> [aria-invalid="true"])',
    ],
    when: insetField,
    declarations: { "box-shadow": "inset 0 0 0 $field.strokeWidth var(--destructive)" },
  },
  {
    selector: search,
    when: insetField,
    declarations: { "box-shadow": "inset 0 0 0 $field.strokeWidth var(--input)" },
  },
  {
    selector: [search, "&:focus-within"],
    when: insetField,
    declarations: { "box-shadow": "inset 0 0 0 $field.strokeWidth var(--ui-field-focus)" },
  },
  {
    selector: ".ui-picker:not(.ui-control-default)",
    declarations: {
      "line-height": "$picker.nonDefault.lineHeight",
      "font-weight": "$picker.nonDefault.fontWeight",
    },
  },
  { selector: button, declarations: { "border-width": "$button.borderWidth" } },
  {
    selector: [button, "&.ui-control-xs"],
    declarations: {
      "--ui-control-gutter": "$button.sizes.xs.paddingInline",
      "--ui-control-text": "$button.sizes.xs.fontSize",
      "border-radius": "$button.sizes.xs.radius",
    },
  },
  {
    selector: [button, "&.ui-control-sm"],
    declarations: {
      "--ui-control-gutter": "$button.sizes.sm.paddingInline",
      "--ui-control-gap": "$button.sizes.sm.gap",
    },
  },
  {
    selector: [button, "&.ui-control-lg"],
    declarations: { "--ui-control-gutter": "$button.sizes.lg.paddingInline" },
  },
  { selector: [button, labeled], declarations: { "--control-icon": "$button.labeled.iconSize" } },
  {
    selector: [button, labeled, "&:not(.ui-control-default) > svg:first-child:not(:only-child)"],
    declarations: { "margin-inline-start": "$button.labeled.nonDefaultIconOffset" },
  },
  {
    selector: [button, labeled, "&:not(.ui-control-default) > svg:last-child:not(:only-child)"],
    declarations: { "margin-inline-end": "$button.labeled.nonDefaultIconOffset" },
  },
  {
    selector: [button, outline],
    when: insetOutline,
    requires: ["button.outline.strokeWidth", "button.outline.strokeFallback"],
    declarations: {
      "--outline-color": "var(--intent-border, $button.outline.strokeFallback)",
      "box-shadow": "inset 0 0 0 $button.outline.strokeWidth var(--outline-color)",
    },
  },
  {
    selector: [button, outline, '&:is(:hover, [aria-expanded="true"])'],
    when: insetOutline,
    declarations: {
      "--outline-color": "var(--intent-border, $button.outline.hoverStrokeFallback)",
      "background-color": "var(--intent-tint, $button.outline.hoverFillFallback)",
    },
  },
  {
    selector: [button, outline, "&:active"],
    declarations: {
      "background-color": "var(--intent-highlight, $button.outline.pressedFillFallback)",
    },
  },
  {
    selector: [button, "&:is(.ui-outline, .ui-ghost):focus-visible:not(.ui-toolbar *)"],
    declarations: { "outline-offset": "$button.quietFocusOffset" },
  },
  {
    selector: [button, "&.ui-ghost:active"],
    declarations: {
      "background-color": "var(--intent-highlight, $button.ghost.pressedFillFallback)",
    },
  },
  {
    selector: [button, "&.ui-control-icon"],
    declarations: { "--control-icon": "$button.iconOnly.iconSize" },
  },
  {
    selector: [button, "&.ui-control-icon", "&.ui-control-xs"],
    declarations: { "--control-icon": "$button.iconOnly.xsIconSize" },
  },
  {
    selector: [button, "&.ui-control-icon", "&.ui-ghost"],
    declarations: { color: "var(--intent-ink, $button.iconOnly.ghostInkFallback)" },
  },
  {
    selector: ".ui-toolbar:not(.ui-control-xs, .ui-control-sm) > .ui-button.ui-control-icon",
    declarations: { "--control-icon": "$toolbar.iconButtonGlyphSize" },
  },
  // Joined buttons need physical borders to share a single edge.
  {
    selector: ".ui-button-group > .ui-button.ui-outline",
    when: insetOutline,
    declarations: {
      border: "$button.outline.strokeWidth solid var(--outline-color)",
      "box-shadow": "none",
    },
  },
  {
    selector: ".ui-tab",
    declarations: { border: "$tabs.border", "font-weight": "$tabs.fontWeight" },
  },
  {
    selector: [".ui-tab", "&[data-active]"],
    declarations: {
      "background-color": "$tabs.active.fill",
      "font-weight": "$tabs.active.fontWeight",
    },
  },
  {
    selector: '.ui-toggle-outline.ui-control-default:not([data-spacing="0"])',
    when: { "toggle.defaultOutlineFrame": "inset" },
    requires: ["toggle.strokeWidth"],
    declarations: {
      "border-width": "0",
      "box-shadow": "inset 0 0 0 $toggle.strokeWidth var(--input)",
    },
  },
  {
    selector: '.ui-toggle[aria-pressed="true"]',
    declarations: {
      "background-color": "var(--intent-tint, $toggle.pressed.fillFallback)",
      color: "var(--intent-ink, $toggle.pressed.inkFallback)",
    },
  },
  {
    selector: '[data-slot="message-footer"] .ui-button',
    declarations: {
      "--control-size": "$message.footerButton.size",
      "--control-icon": "$message.footerButton.iconSize",
      "border-radius": "$message.footerButton.radius",
      color: "$message.footerButton.ink",
    },
  },
  {
    selector: ['[data-slot="message-footer"] .ui-button', "&:hover"],
    declarations: { color: "$message.footerButton.hoverInk" },
  },
  {
    selector: ".ui-composer .ui-button",
    declarations: {
      "--control-icon": "$composer.button.iconSize",
      "border-radius": "$composer.button.radius",
    },
  },
  {
    selector: [".ui-composer .ui-button", "&.ui-ghost"],
    declarations: { color: "$composer.button.ghostInk" },
  },
  {
    selector: [".ui-composer .ui-button", "&.ui-ghost svg"],
    declarations: { color: "$composer.button.ghostIconInk" },
  },
  {
    selector: ".ui-bubble-content",
    declarations: { "border-width": "$bubble.borderWidth", "border-radius": "$bubble.radius" },
  },
  { selector: ".ui-incoming", when: prose, declarations: { width: "100%", "max-width": "100%" } },
  {
    selector: [".ui-incoming", "& > .ui-bubble-content"],
    when: prose,
    declarations: { width: "100%", padding: "0", "border-radius": "0", background: "transparent" },
  },
  // The data-sidebar role survives composition with a collapsible trigger.
  {
    selector: sidebarButton,
    declarations: { "padding-block": "$sidebar.menuButton.paddingBlock" },
  },
  {
    selector: [sidebarButton, "& > svg:first-child"],
    when: { "sidebar.menuButton.iconAlignment": "centerInSlot" },
    declarations: {
      "margin-inline": "calc((var(--ui-sidebar-icon-slot) - var(--ui-sidebar-icon-size)) / 2)",
    },
  },
  {
    selector: [sidebarButton, "& > svg:first-child"],
    declarations: { "stroke-width": "$sidebar.menuButton.iconStrokeWidth" },
  },
  {
    selector: [sidebarButton, "&:focus-visible"],
    when: { "sidebar.menuButton.focus": "insetRing" },
    requires: ["sidebar.menuButton.focusWidth"],
    declarations: {
      outline: "$sidebar.menuButton.focusWidth solid var(--ring)",
      "outline-offset": "-$sidebar.menuButton.focusWidth",
      "box-shadow": "none",
    },
  },
  { selector: ".ui-badge", declarations: { "border-width": "$badge.borderWidth" } },
  {
    selector: [".ui-badge", "&.ui-outline"],
    when: { "badge.outlineFrame": "inset" },
    declarations: {
      "box-shadow": "inset 0 0 0 $badge.strokeWidth var(--intent-border, var(--input))",
    },
  },
  {
    selector: ".ui-alert",
    declarations: { padding: "$alert.padding", "border-radius": "$alert.radius" },
  },
  {
    selector: ".ui-tooltip",
    declarations: {
      padding: "$tooltip.padding",
      font: "$tooltip.font",
      "letter-spacing": "$tooltip.letterSpacing",
      "border-radius": "$tooltip.radius",
      border: "$tooltip.strokeWidth solid $tooltip.strokeColor",
    },
  },
  {
    selector: ".ui-submenu.ui-align-submenu",
    when: offsetSubmenu,
    declarations: { position: "relative", top: "$menu.submenu.offset" },
  },
  {
    selector: [".ui-submenu.ui-align-submenu", '&[data-slot="context-menu-sub-content"]'],
    when: offsetSubmenu,
    declarations: { top: "$menu.submenu.contextOffset" },
  },
  {
    selector: '[data-slot="dropdown-menu-sub-content"]',
    declarations: { "min-width": "min($menu.submenu.dropdownMinWidth, var(--available-width))" },
  },
  { selector: ".ui-menu-item", declarations: { "padding-block": "$menu.itemPaddingBlock" } },
  {
    selector: [".ui-menu-item", '&[role="option"][aria-selected="true"]'],
    declarations: { "font-weight": "$menu.selectedOptionWeight" },
  },
  {
    selector: ".ui-switch",
    declarations: { transition: "background-color $switch.trackTransition" },
  },
  {
    selector: [".ui-switch", '&[data-size="default"]'],
    declarations: { "--_switch-track": "$switch.defaultTrackHeight" },
  },
  {
    selector: [".ui-switch", '&[data-size="sm"]'],
    declarations: { "--_switch-inset": "$switch.smallInset" },
  },
  {
    selector: [".ui-switch", '& [data-slot="switch-thumb"]'],
    declarations: {
      "box-shadow": "$switch.thumbShadow",
      transition: "inset-inline-start $switch.thumbTransition",
    },
  },
  {
    selector: [".ui-switch", "&[data-disabled]"],
    declarations: {
      opacity: "$switch.disabled.opacity",
      "background-color": "$switch.disabled.track",
    },
  },
  {
    selector: [".ui-switch", "&[data-disabled]", "&[data-checked]"],
    declarations: { "background-color": "$switch.disabled.checkedTrack" },
  },
  {
    selector: [".ui-switch", "&[data-disabled]", '& [data-slot="switch-thumb"]'],
    declarations: {
      "box-shadow": "$switch.disabled.thumbShadow",
      "background-color": "$switch.disabled.thumb",
    },
  },
  {
    selector: ".ui-card",
    declarations: {
      "background-color": "$card.surface.fill",
      "box-shadow": "$card.surface.shadow",
    },
  },
  { selector: ".ui-button.ui-solid", declarations: { "box-shadow": "$button.solid.shadow" } },
  {
    selector: ".ui-button.ui-soft",
    declarations: {
      "background-color": "var(--intent-tint, $button.soft.fillFallback)",
      "box-shadow": "$button.soft.shadow",
    },
  },
  // The resting fill outranks the shared hover rule. Reapply the tint on hover only.
  {
    selector: [".ui-button.ui-soft", "&:hover"],
    declarations: {
      "background-color": "var(--intent-highlight, $button.soft.hoverFillFallback)",
      "box-shadow": "$button.soft.hoverShadow",
    },
  },
  {
    selector: ".ui-button.ui-ghost:hover",
    declarations: { "background-color": "var(--intent-tint, $button.ghost.hoverFillFallback)" },
  },
  {
    selector: [
      "@media (prefers-reduced-motion: no-preference)",
      '.ui-button:active:not(:disabled, [aria-disabled="true"])',
    ],
    declarations: { scale: "$button.pressedScale" },
  },
  {
    selector: '[data-slot="tabs-list"][data-variant="default"] .ui-tab[data-active]',
    declarations: {
      "background-color": "$tabs.default.active.fill",
      "box-shadow": "$tabs.default.active.shadow",
    },
  },
  { selector: sidebarSlot, declarations: { "--ui-text": "$sidebar.menuButton.fontSize" } },
  {
    selector: [sidebarSlot, "&[data-active]"],
    declarations: {
      "--ui-sidebar-weight": "$sidebar.menuButton.active.fontWeight",
      "--sidebar-accent": "$sidebar.menuButton.active.fill",
    },
  },
]
