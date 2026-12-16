import type { Recipe } from "../profile-compiler.mts"

// Each selector path is relative to the profile root. Keep compound selectors
// nested to preserve specificity, especially :has(), :is() and state exclusions.
const labeled = ":where(.ui-button, .ui-toggle):not(.ui-control-icon)"
const pickerFrame = ':is(.ui-picker, [data-slot="native-select-wrapper"]):not(select)'
const painted = { "picker.frame": "painted" } as const
const reserved = { "picker.caret.layout": "reserved" } as const
const menu = ".ui-action-menu"
const item = [menu, "& .ui-menu-item"] as const
const submenu = [menu, "&.ui-submenu"] as const
const motion = { "actionMenu.motion.preset": "scaleFade" } as const
const moving = [
  menu,
  "@media (prefers-reduced-motion: no-preference)",
  "&:not(.ui-submenu)",
] as const
const incoming = { "message.incoming.layout": "prose" } as const
const composerIcon = "& .ui-composer > .ui-button.ui-control-icon"

export const surfaces: readonly Recipe[] = [
  ...["xs", "sm", "default", "lg"].flatMap((size) =>
    ["start", "end"].map((side) => ({
      selector: [labeled, `&.ui-control-${size}:has(> [data-icon="inline-${side}"])`],
      declarations: { [`padding-inline-${side}`]: `$controlFrame.iconInset.${size}` },
    })),
  ),
  {
    selector:
      '[data-slot="button-group-text"], :is(.ui-button, .ui-field, .ui-toggle).ui-control-default',
    declarations: { "border-width": "$controlFrame.defaultStrokeWidth" },
  },
  {
    selector: ".ui-toggle.ui-control-default:not(.ui-toggle-outline)",
    declarations: { "border-color": "$controlFrame.plainToggleEdge" },
  },
  {
    selector: ".ui-card",
    declarations: {
      "background-color": "$card.raised.background",
      color: "$card.raised.foreground",
      "border-radius": "$card.raised.radius",
      outline: "$card.raised.strokeWidth solid $card.raised.strokeColor",
      "outline-offset": "calc(-1 * $card.raised.strokeWidth)",
      "box-shadow": "$card.raised.shadow",
    },
  },
  {
    selector: ':is(.ui-field, [data-slot="native-select-wrapper"]).ui-control-sm',
    declarations: {
      "--ui-picker-radius": "$picker.compactRadius",
      "--ui-field-radius": "$picker.compactFieldRadius",
    },
  },
  // A large standalone trigger can reserve block margins within its row.
  // The native wrapper owns those margins, while toolbars set height directly.
  {
    selector:
      ':is(.ui-picker, [data-slot="native-select-wrapper"]).ui-control-lg:not(.ui-toolbar *)',
    when: { "picker.largeLayout": "inset" },
    requires: ["picker.largeMargin"],
    declarations: {
      "--picker-margin": "$picker.largeMargin",
      "--control-size": "calc(var(--ui-control-lg) - 2 * var(--picker-margin))",
    },
  },
  {
    selector: [
      ':is(.ui-picker, [data-slot="native-select-wrapper"]).ui-control-lg:not(.ui-toolbar *)',
      "&:not(select)",
    ],
    when: { "picker.largeLayout": "inset" },
    declarations: { "margin-block": "var(--picker-margin)" },
  },
  // Paint on the wrapper for a native select, which cannot host ::after.
  {
    selector: pickerFrame,
    when: painted,
    requires: [
      "picker.background",
      "picker.strokeColor",
      "picker.strokeWidth",
      "picker.shadow",
      "picker.duration",
    ],
    declarations: {
      position: "relative",
      "--picker-fill": "$picker.background",
      "--picker-edge": "$picker.strokeColor",
      "--picker-duration": "$picker.duration",
    },
  },
  {
    selector: [
      pickerFrame,
      "@media (hover: hover)",
      "&:is(:hover, :active):not(:disabled, :has(> :disabled))",
    ],
    when: painted,
    declarations: {
      "--picker-fill": "$picker.hover.background",
      "--picker-edge": "$picker.hover.strokeColor",
      "--picker-duration": "$picker.hover.duration",
    },
  },
  {
    selector: [pickerFrame, "&::after"],
    when: painted,
    declarations: {
      content: '""',
      position: "absolute",
      inset: "0",
      "border-radius": "inherit",
      "pointer-events": "none",
      "box-shadow": "0 0 0 $picker.strokeWidth var(--picker-edge), $picker.shadow",
    },
  },
  {
    selector: [pickerFrame, "@media (prefers-reduced-motion: no-preference)", "&::after"],
    when: painted,
    declarations: {
      transition: "box-shadow var(--picker-duration) var(--ui-ease-feedback)",
    },
  },
  {
    selector: [pickerFrame, '&[data-slot="native-select-wrapper"]::after'],
    when: painted,
    declarations: { inset: "$picker.strokeWidth", "border-radius": "var(--ui-picker-radius)" },
  },
  {
    selector: ".ui-picker",
    when: painted,
    declarations: {
      border: "$picker.strokeWidth solid transparent",
      background: "var(--picker-fill) padding-box",
      color: "$picker.foreground",
      "text-rendering": "$picker.textRendering",
    },
  },
  {
    selector: [".ui-picker", "@media (prefers-reduced-motion: no-preference)"],
    when: painted,
    declarations: {
      "transition-property": "background-color, border, color",
      "transition-timing-function": "var(--ui-ease-feedback)",
      "transition-duration": "var(--picker-duration)",
    },
  },
  {
    selector: [".ui-picker", "&:not(.ui-control-default)"],
    declarations: { "font-weight": "$picker.alternate.weight" },
  },
  {
    // Extra-small pickers need the entire inner height for the label.
    selector: [".ui-picker", "&:is(.ui-control-sm, .ui-control-lg)"],
    declarations: { "padding-block": "$picker.alternate.paddingBlock" },
  },
  // Default custom triggers keep the caret in flow. Other sizes reserve room
  // for the absolute caret; native controls need that reserve at every size.
  {
    selector: [".ui-picker", "&:not(.ui-control-default)", "& > .ui-picker-caret"],
    when: reserved,
    requires: ["picker.strokeWidth"],
    declarations: { position: "absolute" },
  },
  {
    selector: [".ui-picker", "&:is(select, :not(.ui-control-default))"],
    when: reserved,
    declarations: {
      "padding-inline-end":
        "calc(var(--ui-picker-gutter) + var(--ui-picker-caret-width) + var(--ui-picker-gap))",
    },
  },
  {
    selector: [".ui-picker", "&:not(:focus-visible)"],
    when: painted,
    declarations: { "box-shadow": "none" },
  },
  {
    selector: [".ui-picker", "&[data-placeholder]"],
    declarations: { "--muted-foreground": "$picker.placeholderColor" },
  },
  {
    selector: [".ui-picker-caret", '&[data-slot="native-select-icon"]'],
    when: reserved,
    declarations: { "inset-inline-end": "calc(var(--ui-picker-gutter) + $picker.strokeWidth)" },
  },
  {
    selector: ".ui-picker-caret",
    when: reserved,
    declarations: { width: "$picker.caret.width", height: "100%", color: "$picker.caret.color" },
  },

  // Scope these values to action menus. Picker options and command results
  // continue to use the unmodified list roles.
  {
    selector: menu,
    declarations: {
      "--ui-menu-surface": "$actionMenu.surface",
      "--ui-menu-shadow": "$actionMenu.shadow",
      "--ui-menu-highlight": "$actionMenu.highlight",
      "--ui-menu-gutter": "$actionMenu.gutter",
      "--ui-menu-highlight-inset": "$actionMenu.highlightInset",
      "--ui-popup-radius": "$actionMenu.radius",
      "--ui-popup-ring": "$actionMenu.ring",
      "--ui-menu-row": "$actionMenu.rowHeight",
      "--ui-menu-radius": "$actionMenu.itemRadius",
      "--ui-menu-icon": "$actionMenu.iconSize",
      "--ui-menu-indicator": "$actionMenu.indicatorSize",
      "--ui-menu-item-gutter": "$actionMenu.itemGutter",
      "--ui-menu-padding": "$actionMenu.padding",
      "--ui-menu-divider-margin": "$actionMenu.divider.margin",
      "--popover-foreground": "$actionMenu.foreground",
      "--accent-foreground": "$actionMenu.focusForeground",
      "--muted-foreground": "$actionMenu.mutedForeground",
      border: "$actionMenu.strokeWidth solid $actionMenu.strokeColor",
      width: "$actionMenu.width",
      "max-width": "min($actionMenu.maxWidth, var(--available-width))",
      "scroll-padding-block": "$actionMenu.scrollPaddingBlock",
      "scrollbar-width": "$actionMenu.scrollbarWidth",
    },
  },
  {
    selector: [menu, "&:is([data-open], [data-closed])"],
    when: motion,
    requires: [
      "actionMenu.motion.scaleDuration",
      "actionMenu.motion.scaleEasing",
      "actionMenu.motion.fadeDuration",
      "actionMenu.motion.fadeEasing",
      "actionMenu.motion.endpointScale",
    ],
    declarations: { animation: "none" },
  },
  {
    selector: moving,
    when: motion,
    declarations: {
      transition:
        "scale $actionMenu.motion.scaleDuration $actionMenu.motion.scaleEasing, opacity $actionMenu.motion.fadeDuration $actionMenu.motion.fadeEasing",
    },
  },
  {
    selector: [...moving, "&:is([data-starting-style], [data-ending-style])"],
    when: motion,
    declarations: { opacity: "0", scale: "$actionMenu.motion.endpointScale" },
  },
  {
    selector: [...moving, "&[data-ending-style]"],
    when: motion,
    declarations: { "transition-duration": "$actionMenu.motion.exitDuration" },
  },
  {
    selector: submenu,
    when: { "actionMenu.submenu.alignment": "firstRow" },
    requires: ["actionMenu.strokeWidth"],
    declarations: { "--ui-menu-shadow": "$actionMenu.submenu.shadow", position: "relative" },
  },
  {
    selector: [...submenu, '&.ui-align-submenu[data-align="start"]'],
    when: { "actionMenu.submenu.alignment": "firstRow" },
    declarations: { top: "calc(-1 * (var(--ui-menu-gutter) + $actionMenu.strokeWidth))" },
  },
  {
    selector: [...submenu, '&.ui-join-submenu[data-side="right"]'],
    declarations: { right: "$actionMenu.submenu.overlap" },
  },
  {
    selector: [...submenu, '&.ui-join-submenu[data-side="left"]'],
    declarations: { left: "$actionMenu.submenu.overlap" },
  },
  {
    selector: [
      menu,
      "&:has(> .ui-menu-label:first-child, > :first-child > .ui-menu-label:first-child)",
    ],
    when: { "actionMenu.label.layout": "flushFirst" },
    declarations: { "padding-top": "0" },
  },
  {
    selector: [menu, "& .ui-menu-label"],
    declarations: {
      height: "$actionMenu.label.height",
      "padding-block": "$actionMenu.label.paddingBlock",
      font: "$actionMenu.label.font",
    },
  },
  {
    selector: item,
    declarations: {
      "padding-block": "$actionMenu.item.paddingBlock",
      font: "$actionMenu.item.font",
      "white-space": "$actionMenu.item.whiteSpace",
    },
  },
  {
    selector: [...item, "&:not(.ui-menu-choice-end)"],
    declarations: { "padding-inline-end": "$actionMenu.item.paddingEnd" },
  },
  {
    selector: [...item, "&[data-disabled]"],
    declarations: { color: "$actionMenu.item.disabledColor" },
  },
  {
    selector: [...item, '&:not([data-variant="destructive"]) svg'],
    declarations: { color: "$actionMenu.item.iconColor" },
  },
  {
    selector: [...item, "&:not([data-popup-open]) > .ui-menu-arrow"],
    declarations: { color: "$actionMenu.item.closedArrowColor" },
  },
  {
    selector: [...item, "& .ui-menu-check"],
    declarations: { "--ui-icon-stroke": "$actionMenu.item.checkStrokeWidth" },
  },
  {
    selector: [...item, "&.ui-menu-choice-end .ui-menu-check"],
    declarations: { "margin-inline-end": "$actionMenu.item.checkEndSpacing" },
  },
  {
    selector: [
      ...item,
      '&:is(:focus, [data-highlighted]):not([data-disabled], [data-variant="destructive"]) svg',
    ],
    declarations: { color: "$actionMenu.item.focusIconColor" },
  },
  {
    selector: [...item, "&[data-popup-open]:not(:focus)"],
    declarations: { "--ui-menu-highlight": "$actionMenu.item.openParentHighlight" },
  },
  {
    selector: [menu, "& .ui-menu-divider"],
    when: { "actionMenu.divider.layout": "centered" },
    requires: [
      "actionMenu.divider.height",
      "actionMenu.divider.strokeColor",
      "actionMenu.strokeWidth",
    ],
    declarations: {
      height: "$actionMenu.divider.height",
      "padding-top": "$actionMenu.divider.inset",
      background: "transparent",
    },
  },
  {
    selector: [menu, "& .ui-menu-divider", "&::after"],
    when: { "actionMenu.divider.layout": "centered" },
    declarations: {
      content: '""',
      display: "block",
      "border-bottom": "$actionMenu.strokeWidth solid $actionMenu.divider.strokeColor",
    },
  },
  {
    selector: ".ui-badge",
    declarations: { "border-width": "$badge.hairlineWidth" },
  },
  {
    selector: ".ui-toggle.ui-control-sm",
    declarations: { "border-radius": "$toggle.compactRadius" },
  },
  {
    selector: '.ui-toggle[aria-pressed="true"]',
    declarations: { "background-color": "var(--intent-tint, $toggle.pressedFillFallback)" },
  },
  {
    selector:
      '.ui-toolbar-item, [data-slot="navigation-menu-item"] > [data-slot="navigation-menu-link"], .ui-tab',
    declarations: { border: "$controlFrame.navigationStrokeWidth solid transparent" },
  },
  {
    selector: ".ui-tab[data-active]",
    declarations: {
      "box-shadow": "$tab.activeFrame.shadow",
      "border-color": "$tab.activeFrame.strokeColor",
    },
  },

  // The sidebar role survives a render prop replacing the button's data-slot.
  {
    selector: '& [data-sidebar="menu-button"] > svg:first-child',
    declarations: {
      "margin-inline-end": "$sidebar.leadingIcon.endSpacing",
      "--ui-icon-stroke": "$sidebar.leadingIcon.strokeWidth",
    },
  },
  {
    selector: "& .ui-incoming",
    declarations: { "max-width": "$message.incoming.maxWidth" },
  },
  {
    selector: ["& .ui-incoming", "& > .ui-bubble-content"],
    when: incoming,
    declarations: { background: "transparent", border: "0", "border-radius": "0", padding: "0" },
  },
  {
    selector: "& .ui-outgoing > .ui-bubble-content",
    declarations: {
      "--ui-bubble-radius": "$message.outgoing.radius",
      border: "$message.outgoing.border",
    },
  },
  {
    selector: composerIcon,
    declarations: {
      border: "$composer.iconButton.border",
      "border-radius": "$composer.iconButton.radius",
    },
  },
  {
    selector: [composerIcon, "&.ui-ghost"],
    declarations: {
      "background-color": "$composer.iconButton.ghost.background",
      color: "$composer.iconButton.ghost.foreground",
    },
  },
  {
    selector: [composerIcon, "&.ui-ghost", '&:is(:hover, [aria-expanded="true"])'],
    declarations: {
      "background-color": "$composer.iconButton.ghost.hover.background",
      color: "$composer.iconButton.ghost.hover.foreground",
    },
  },
]
