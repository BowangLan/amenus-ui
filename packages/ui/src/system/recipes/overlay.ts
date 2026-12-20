import { defineRecipe, token, type Declaration, type Rule } from "#system/recipes/define"

const slot = (name: string) => `[data-slot="${name}"]`
const motion = "(prefers-reduced-motion: no-preference)"
const overlay = token("--ui-z-overlay")
const row = token("--ui-space-row")
const section = token("--ui-space-section")
const inline = token("--ui-space-inline")
const font: Declaration[] = [
  ["font-size", token("--ui-text")],
  ["line-height", token("--ui-leading")],
]
const column: Declaration[] = [
  ["display", "flex"],
  ["flex-direction", "column"],
]
const title: Declaration[] = [
  ...font,
  ["font-weight", token("--ui-semibold")],
  ["text-wrap", "balance"],
]
const description: Declaration[] = [
  ...font,
  ["text-wrap", "pretty"],
  ["color", token("--muted-foreground")],
]
const positioner: Declaration[] = [
  ["isolation", "isolate"],
  ["z-index", overlay],
]
const overlayMotion = (selector: string, scale = true): Rule[] => [
  {
    selector,
    media: motion,
    declarations: [
      [
        "transition",
        "opacity var(--ui-overlay-duration) var(--ui-ease-overlay), scale var(--ui-overlay-duration) var(--ui-ease-overlay)",
      ],
    ],
  },
  {
    selector: `${selector}:is([data-starting-style],[data-ending-style])`,
    media: motion,
    declarations: scale
      ? [
          ["opacity", "0"],
          ["scale", ".98"],
        ]
      : [["opacity", "0"]],
  },
]
const popupRing = (shadow: "--ui-tooltip-shadow" | "--popup-shadow" | "--ui-dialog-shadow") =>
  `0 0 0 var(--ui-popup-ring) var(--ui-overlay-border), var(${shadow}, 0 0 #0000)`
const backdrop: Declaration[] = [
  ["position", "fixed"],
  ["inset", "0"],
  ["z-index", overlay],
  ["background-color", token("--ui-backdrop")],
]
const close: Declaration[] = [
  ["position", "absolute"],
  ["top", "calc(var(--ui-space-section) - 4px)"],
  ["inset-inline-end", "calc(var(--ui-space-section) - 4px)"],
]

export const tooltipRecipe = defineRecipe({
  slots: {
    positioner: { selector: slot("tooltip-positioner"), base: positioner },
    content: {
      selector: slot("tooltip-content"),
      base: [
        ["z-index", overlay],
        ["display", "inline-flex"],
        ["width", "fit-content"],
        ["max-width", "20rem"],
        ["transform-origin", token("--transform-origin")],
        ["align-items", "center"],
        ["gap", "calc(var(--spacing) * 1.5)"],
        ["background-color", token("--ui-tooltip")],
        ["color", token("--ui-tooltip-fg")],
        ["box-shadow", popupRing("--ui-tooltip-shadow")],
        ["padding", "6px 10px"],
        ["font", "var(--ui-medium) var(--ui-text-xs) / var(--ui-text-xs-leading) var(--ui-sans)"],
        ["border-radius", token("--radius")],
      ],
    },
  },
  variants: {},
  defaults: {},
  states: [
    ...overlayMotion(slot("tooltip-content")),
    {
      selector: `${slot("tooltip-content")}[data-instant]`,
      declarations: [["transition", "none"]],
    },
    {
      selector: `${slot("tooltip-content")}:has(${slot("kbd")})`,
      declarations: [["padding-inline-end", "calc(var(--spacing) * 1.5)"]],
    },
    {
      selector: `${slot("tooltip-content")} ${slot("kbd")}`,
      declarations: [
        ["position", "relative"],
        ["isolation", "isolate"],
        ["z-index", overlay],
        ["border-radius", token("--ui-radius-sm")],
      ],
    },
  ],
})

export const popoverRecipe = defineRecipe({
  slots: {
    positioner: { selector: slot("popover-positioner"), base: positioner },
    content: {
      selector: slot("popover-content"),
      base: [
        ["z-index", overlay],
        ...column,
        ["width", "calc(var(--spacing) * 72)"],
        ["max-width", token("--available-width")],
        ["transform-origin", token("--transform-origin")],
        ["gap", row],
        ["padding", row],
        ...font,
        ["outline", "2px solid transparent"],
        ["outline-offset", "2px"],
        ["background-color", token("--popover")],
        ["color", token("--popover-foreground")],
        ["border-radius", token("--ui-popup-radius")],
        ["box-shadow", popupRing("--popup-shadow")],
      ],
    },
    header: {
      selector: slot("popover-header"),
      base: [...column, ["gap", "calc(var(--spacing) * .5)"], ...font],
    },
    title: {
      selector: slot("popover-title"),
      base: [
        ["text-wrap", "balance"],
        ["font-weight", token("--ui-medium")],
      ],
    },
    description: {
      selector: slot("popover-description"),
      base: [
        ["text-wrap", "pretty"],
        ["color", token("--muted-foreground")],
      ],
    },
  },
  variants: {},
  defaults: {},
  states: [
    ...overlayMotion(slot("popover-content")),
    {
      selector: `${slot("popover-content")}[data-flush]`,
      declarations: [
        ["width", "auto"],
        ["padding", "0"],
      ],
    },
  ],
})

export const dialogRecipe = defineRecipe({
  slots: {
    overlay: { selector: slot("dialog-overlay"), base: [...backdrop, ["isolation", "isolate"]] },
    content: {
      selector: slot("dialog-content"),
      base: [
        ["position", "fixed"],
        ["top", "50%"],
        ["left", "50%"],
        ["z-index", overlay],
        ...column,
        ["max-height", "calc(100dvh - 2rem)"],
        ["width", "calc(100% - 2rem)"],
        ["max-width", "calc(100% - 2rem)"],
        ["overflow-y", "auto"],
        ["overscroll-behavior-y", "contain"],
        ["overflow-wrap", "anywhere"],
        ["translate", "-50% -50%"],
        ["gap", section],
        ...font,
        ["outline", "none"],
        ["background-color", token("--popover")],
        ["color", token("--popover-foreground")],
        ["border-radius", token("--ui-dialog-radius")],
        ["padding", section],
        ["box-shadow", popupRing("--ui-dialog-shadow")],
      ],
    },
    close: { selector: `${slot("dialog-content")} > ${slot("dialog-close")}`, base: close },
    header: { selector: slot("dialog-header"), base: [...column, ["gap", inline]] },
    footer: {
      selector: slot("dialog-footer"),
      base: [
        ["margin-inline", "calc(-1 * var(--ui-space-section))"],
        ["margin-bottom", "calc(-1 * var(--ui-space-section))"],
        ["display", "flex"],
        ["flex-direction", "column-reverse"],
        ["gap", inline],
        ["border-bottom-left-radius", token("--ui-dialog-radius")],
        ["border-bottom-right-radius", token("--ui-dialog-radius")],
        ["border-top", "var(--ui-content-border-width) solid var(--ui-content-border)"],
        ["background-color", "color-mix(in oklab, var(--muted) 50%, transparent)"],
        ["padding-inline", section],
        ["padding-block", token("--ui-space-group")],
      ],
    },
    title: { selector: slot("dialog-title"), base: title },
    description: { selector: slot("dialog-description"), base: description },
  },
  variants: {},
  defaults: {},
  states: [
    ...overlayMotion(slot("dialog-overlay"), false),
    ...overlayMotion(slot("dialog-content")),
    {
      selector: slot("dialog-content"),
      media: "(width >= 40rem)",
      declarations: [["max-width", token("--ui-dialog-width")]],
    },
    {
      selector: slot("dialog-footer"),
      media: "(width >= 40rem)",
      declarations: [
        ["flex-direction", "row"],
        ["justify-content", "end"],
      ],
    },
    {
      selector: `${slot("dialog-content")}:has(> ${slot("dialog-close")}) > ${slot("dialog-header")}`,
      declarations: [["padding-inline-end", token("--ui-control")]],
    },
    {
      selector: `${slot("dialog-description")} > a`,
      declarations: [
        ["text-decoration-line", "underline"],
        ["text-decoration-color", "color-mix(in oklab, currentColor 40%, transparent)"],
        ["text-underline-offset", "4px"],
      ],
    },
    {
      selector: `${slot("dialog-description")} > a:hover`,
      declarations: [
        ["text-decoration-color", "currentColor"],
        ["color", token("--foreground")],
      ],
    },
  ],
})

// Sidebar composes Sheet with its own public slot; keep the panel's behavior.
const sheetContent = `:is(${slot("sheet-content")}, [data-recipe-sheet-content])`
const sheetSide = (side: string) => `${sheetContent}[data-side="${side}"]`
const sheetBorder = "var(--ui-content-border-width) solid var(--ui-content-border)"
const sheetVertical: Declaration[] = [
  ["inset-inline", "0"],
  ["height", "auto"],
]
const sheetHorizontal: Declaration[] = [
  ["inset-block", "0"],
  ["height", "100%"],
  ["width", "75%"],
]
export const sheetRecipe = defineRecipe({
  slots: {
    overlay: { selector: slot("sheet-overlay"), base: backdrop },
    content: {
      selector: sheetContent,
      base: [
        ["position", "fixed"],
        ["z-index", overlay],
        ...column,
        ["gap", section],
        ["background-color", token("--popover")],
        ["background-clip", "padding-box"],
        ["color", token("--popover-foreground")],
        ...font,
        ["box-shadow", token("--popup-shadow")],
        ["max-height", "100dvh"],
        ["overflow-y", "auto"],
        ["overscroll-behavior-y", "contain"],
      ],
    },
    close: { selector: `${sheetContent} > ${slot("sheet-close")}`, base: close },
    header: {
      selector: slot("sheet-header"),
      base: [...column, ["gap", "calc(var(--spacing) * .5)"], ["padding", section]],
    },
    footer: {
      selector: slot("sheet-footer"),
      base: [["margin-top", "auto"], ...column, ["gap", inline], ["padding", section]],
    },
    title: { selector: slot("sheet-title"), base: [...title, ["color", token("--foreground")]] },
    description: { selector: slot("sheet-description"), base: description },
    body: {
      selector: slot("sheet-body"),
      base: [
        ["display", "grid"],
        ["min-height", "0"],
        ["min-width", "0"],
        ["overflow-y", "auto"],
        ["overscroll-behavior-y", "contain"],
        ["gap", section],
        ["padding-inline", section],
        ["padding-bottom", section],
      ],
    },
  },
  variants: {
    side: {
      slot: "content",
      attribute: "data-side",
      options: {
        top: [...sheetVertical, ["top", "0"], ["border-bottom", sheetBorder]],
        bottom: [...sheetVertical, ["bottom", "0"], ["border-top", sheetBorder]],
        left: [...sheetHorizontal, ["left", "0"], ["border-right", sheetBorder]],
        right: [...sheetHorizontal, ["right", "0"], ["border-left", sheetBorder]],
      },
    },
  },
  defaults: { side: "right" },
  states: [
    ...overlayMotion(slot("sheet-overlay"), false),
    {
      selector: sheetContent,
      media: motion,
      declarations: [["transition", "translate 200ms var(--ui-ease-overlay)"]],
    },
    {
      selector: `${sheetContent}:has(> ${slot("sheet-close")}) > ${slot("sheet-header")}`,
      declarations: [["padding-inline-end", "calc(var(--ui-space-section) + var(--ui-control))"]],
    },
    {
      selector: `${sheetSide("left")}, ${sheetSide("right")}`,
      media: "(width >= 40rem)",
      declarations: [["max-width", "24rem"]],
    },
    ...Object.entries({ left: "-100% 0", right: "100% 0", top: "0 -100%", bottom: "0 100%" }).map(
      ([side, value]): Rule => ({
        selector: `${sheetSide(side)}:is([data-starting-style],[data-ending-style])`,
        media: motion,
        declarations: [["translate", value]],
      }),
    ),
  ],
})

const alertContent = slot("alert-dialog-content")
const alertHeader = slot("alert-dialog-header")
const alertMedia = slot("alert-dialog-media")
const alertDescription = slot("alert-dialog-description")

export const alertDialogRecipe = defineRecipe({
  slots: {
    overlay: {
      selector: slot("alert-dialog-overlay"),
      base: [...backdrop, ["isolation", "isolate"]],
    },
    content: {
      selector: alertContent,
      base: dialogRecipe.slots.content.base.filter(
        ([prop]) => prop !== "max-width" && prop !== "font-size" && prop !== "line-height",
      ),
    },
    header: {
      selector: alertHeader,
      base: [
        ["display", "grid"],
        ["grid-template-rows", "auto 1fr"],
        ["place-items", "center"],
        ["gap", token("--ui-space-tight")],
        ["text-align", "center"],
      ],
    },
    footer: { selector: slot("alert-dialog-footer"), base: dialogRecipe.slots.footer.base },
    media: {
      selector: alertMedia,
      base: [
        ["margin-bottom", inline],
        ["display", "inline-flex"],
        ["width", "calc(var(--spacing) * 10)"],
        ["height", "calc(var(--spacing) * 10)"],
        ["align-items", "center"],
        ["justify-content", "center"],
        ["border-radius", token("--ui-radius-md")],
        ["background-color", token("--muted")],
      ],
    },
    title: { selector: slot("alert-dialog-title"), base: title },
    description: { selector: alertDescription, base: description },
  },
  variants: {
    size: {
      slot: "content",
      attribute: "data-size",
      options: {
        default: [["max-width", "20rem"]],
        sm: [["max-width", "20rem"]],
      },
    },
  },
  defaults: { size: "default" },
  states: [
    ...overlayMotion(slot("alert-dialog-overlay"), false),
    ...overlayMotion(alertContent),
    {
      selector: `${alertContent}[data-size="default"]`,
      media: "(width >= 40rem)",
      declarations: [["max-width", token("--ui-dialog-width")]],
    },
    {
      selector: `${alertHeader}:has(${alertMedia})`,
      declarations: [
        ["grid-template-rows", "auto auto 1fr"],
        ["column-gap", section],
      ],
    },
    {
      selector: `${alertContent}[data-size="default"] ${alertHeader}`,
      media: "(width >= 40rem)",
      declarations: [
        ["place-items", "start"],
        ["text-align", "left"],
      ],
    },
    {
      selector: `${alertContent}[data-size="default"] ${alertHeader}:has(${alertMedia})`,
      media: "(width >= 40rem)",
      declarations: [["grid-template-rows", "auto 1fr"]],
    },
    {
      selector: slot("alert-dialog-footer"),
      media: "(width >= 40rem)",
      declarations: [
        ["flex-direction", "row"],
        ["justify-content", "end"],
      ],
    },
    {
      selector: `${alertContent}[data-size="sm"] ${slot("alert-dialog-footer")}`,
      declarations: [
        ["display", "grid"],
        ["grid-template-columns", "repeat(2, minmax(0, 1fr))"],
      ],
    },
    {
      selector: `${alertContent}[data-size="default"] ${alertMedia}`,
      media: "(width >= 40rem)",
      declarations: [["grid-row", "span 2 / span 2"]],
    },
    {
      selector: `${alertMedia} > svg:not([class*="size-"])`,
      declarations: [
        ["width", "calc(var(--spacing) * 6)"],
        ["height", "calc(var(--spacing) * 6)"],
      ],
    },
    {
      selector: `${alertContent}[data-size="default"]:has(${alertMedia}) ${slot("alert-dialog-title")}`,
      media: "(width >= 40rem)",
      declarations: [["grid-column-start", "2"]],
    },
    {
      selector: `${alertDescription} > a`,
      declarations: [
        ["text-decoration-line", "underline"],
        ["text-decoration-color", "color-mix(in oklab, currentColor 40%, transparent)"],
        ["text-underline-offset", "4px"],
      ],
    },
    {
      selector: `${alertDescription} > a:hover`,
      declarations: [
        ["text-decoration-color", "currentColor"],
        ["color", token("--foreground")],
      ],
    },
  ],
})

export const hoverCardRecipe = defineRecipe({
  slots: {
    positioner: { selector: slot("hover-card-positioner"), base: positioner },
    content: {
      selector: slot("hover-card-content"),
      base: [
        ...popoverRecipe.slots.content.base.filter(
          ([prop]) => !["display", "flex-direction", "width", "gap"].includes(prop),
        ),
        ["width", "calc(var(--spacing) * 64)"],
      ],
    },
  },
  variants: {},
  defaults: {},
  states: overlayMotion(slot("hover-card-content")),
})
