import { defineRecipe, token } from "#system/recipes/define"

const root = '[data-slot="attachment"]'
const media = '[data-slot="attachment-media"]'
const content = '[data-slot="attachment-content"]'
const actions = '[data-slot="attachment-actions"]'
const description = '[data-slot="attachment-description"]'
const group = '[data-slot="attachment-group"]'
const vertical = `${root}[data-orientation="vertical"]`
const sized = (size: string) => `${root}[data-size="${size}"]`
const error = `${root}[data-state="error"]`
const step = (n: number) => `calc(var(--spacing) * ${n})`
const icon = (n: number) =>
  [
    ["width", step(n)],
    ["height", step(n)],
  ] as const
const flexCenter = [
  ["display", "flex"],
  ["align-items", "center"],
] as const
const xsText = [
  ["font-size", token("--ui-text-xs")],
  ["line-height", token("--ui-text-xs-leading")],
] as const
const smText = [
  ["font-size", token("--ui-text")],
  ["line-height", token("--ui-leading")],
] as const
const truncate = [
  ["display", "block"],
  ["max-width", "100%"],
  ["min-width", "0"],
  ["overflow", "hidden"],
  ["text-overflow", "ellipsis"],
  ["white-space", "nowrap"],
] as const
const errorPaint = [
  ["background-color", "color-mix(in oklab, var(--destructive) 10%, transparent)"],
  ["color", token("--destructive")],
] as const
const contentPaddings = [
  ["default", "--ui-space-row", "--ui-space-inline"],
  ["sm", "--ui-space-inline", "--ui-space-tight"],
  ["xs", "--ui-space-tight", "--ui-space-detail"],
] as const

export const attachmentRecipe = defineRecipe({
  slots: {
    root: {
      selector: root,
      base: [
        ["position", "relative"],
        ["display", "flex"],
        ["width", "fit-content"],
        ["max-width", "100%"],
        ["min-width", "0"],
        ["flex-shrink", "0"],
        ["flex-wrap", "wrap"],
        ["border", "1px solid"],
        ["background-color", token("--card")],
        ["color", token("--card-foreground")],
        [
          "transition-property",
          "color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --tw-gradient-from, --tw-gradient-via, --tw-gradient-to",
        ],
        ["transition-timing-function", "var(--tw-ease, var(--default-transition-timing-function))"],
        ["transition-duration", "var(--tw-duration, var(--default-transition-duration))"],
      ],
    },
    media: {
      selector: media,
      base: [
        ...flexCenter,
        ["position", "relative"],
        ["aspect-ratio", "1"],
        ["width", step(8)],
        ["flex-shrink", "0"],
        ["justify-content", "center"],
        ["overflow", "hidden"],
        ["border-radius", token("--radius")],
        ["background-color", token("--muted")],
        ["color", token("--foreground")],
      ],
    },
    content: {
      selector: content,
      base: [
        ["max-width", "100%"],
        ["min-width", "0"],
        ["flex", "1"],
        ["line-height", "1.25"],
      ],
    },
    title: {
      selector: '[data-slot="attachment-title"]',
      base: [...truncate, ["font-weight", token("--ui-medium")]],
    },
    description: {
      selector: description,
      base: [
        ...truncate,
        ...xsText,
        ["margin-top", step(0.5)],
        ["color", token("--muted-foreground")],
      ],
    },
    actions: {
      selector: actions,
      base: [...flexCenter, ["position", "relative"], ["z-index", "20"], ["flex-shrink", "0"]],
    },
    trigger: {
      selector: '[data-slot="attachment-trigger"]',
      base: [
        ["position", "absolute"],
        ["inset", "0"],
        ["z-index", "10"],
        ["outline-style", "none"],
      ],
    },
    group: {
      selector: group,
      base: [
        ["display", "flex"],
        ["min-width", "0"],
        ["scroll-snap-type", "x mandatory"],
        ["scroll-padding-inline", step(1)],
        ["scrollbar-width", "none"],
        ["gap", token("--ui-space-group")],
        ["overflow-x", "auto"],
        ["overscroll-behavior-x", "contain"],
        ["padding-block", token("--ui-space-detail")],
      ],
    },
  },
  variants: {
    size: {
      slot: "root",
      attribute: "data-size",
      options: {
        default: [...smText, ["gap", token("--ui-space-inline")]],
        sm: [...xsText, ["gap", token("--ui-space-inline")]],
        xs: [...xsText, ["gap", token("--ui-space-tight")], ["border-radius", token("--radius")]],
      },
    },
    orientation: {
      slot: "root",
      attribute: "data-orientation",
      options: {
        horizontal: [
          ["min-width", step(40)],
          ["align-items", "center"],
        ],
        vertical: [
          ["width", step(24)],
          ["flex-direction", "column"],
        ],
      },
    },
    mediaVariant: {
      slot: "media",
      attribute: "data-variant",
      options: {
        icon: [],
        document: errorPaint,
        image: [["opacity", ".6"]],
      },
    },
  },
  defaults: { size: "default", orientation: "horizontal", mediaVariant: "icon" },
  states: [
    {
      selector: `${root}:not(.ui-message-group *)`,
      declarations: [["border-radius", token("--radius")]],
    },
    {
      selector: `${root}:focus-within`,
      declarations: [["box-shadow", "0 0 0 1px color-mix(in oklab, var(--ring) 50%, transparent)"]],
    },
    {
      selector: `${root}:has(> a, > button):hover`,
      media: "(hover: hover)",
      declarations: [["background-color", "color-mix(in oklab, var(--muted) 50%, transparent)"]],
    },
    {
      selector: error,
      declarations: [["border-color", "color-mix(in oklab, var(--destructive) 30%, transparent)"]],
    },
    { selector: `${root}[data-state="idle"]`, declarations: [["border-style", "dashed"]] },
    ...contentPaddings.flatMap(([size, inline, block]) => [
      {
        selector: `${sized(size)}:has(${content})`,
        declarations: [
          ["padding-inline", token(inline)],
          ["padding-block", token(block)],
        ] as const,
      },
      {
        selector: `${sized(size)}:has(${media})`,
        declarations: [["padding", token(block)]] as const,
      },
    ]),
    { selector: `${vertical}:has(${content})`, declarations: [["width", step(30)]] },
    { selector: `${vertical} ${media}`, declarations: [["width", "100%"]] },
    { selector: `${sized("sm")} ${media}`, declarations: [["width", step(8)]] },
    {
      selector: `${sized("xs")} ${media}`,
      declarations: [
        // Matches the two text lines, so the tile and the text share one height.
        ["width", step(9)],
        ["border-radius", token("--ui-radius-md")],
      ],
    },
    { selector: `${sized("xs")} ${description}`, declarations: [["margin-top", "0"]] },
    { selector: `${error} ${media}`, declarations: errorPaint },
    {
      selector: `${vertical} ${media} > [data-slot="spinner"]`,
      declarations: [
        ["width", step(6) + " !important"],
        ["height", step(6) + " !important"],
      ],
    },
    { selector: `${media} svg`, declarations: [["pointer-events", "none"]] },
    { selector: `${media} svg:not([class*="size-"])`, declarations: icon(4) },
    { selector: `${vertical} ${media} svg:not([class*="size-"])`, declarations: icon(6) },
    { selector: `${sized("xs")} ${media} svg:not([class*="size-"])`, declarations: icon(3.5) },
    {
      selector: `${root}:is([data-state="done"], [data-state="idle"]) ${media}[data-variant="image"]`,
      declarations: [["opacity", "1"]],
    },
    {
      selector: `${media}[data-variant="image"] > img`,
      declarations: [
        ["aspect-ratio", "1"],
        ["width", "100%"],
        ["object-fit", "cover"],
      ],
    },
    {
      selector: `${vertical} ${content}`,
      declarations: [["padding-inline", token("--ui-space-detail")]],
    },
    {
      selector: `${error} ${description}`,
      declarations: [["color", "color-mix(in oklab, var(--destructive) 80%, transparent)"]],
    },
    {
      selector: `${vertical} ${actions}`,
      declarations: [
        ["position", "absolute"],
        ["top", token("--ui-space-group")],
        ["right", token("--ui-space-group")],
        ["gap", token("--ui-space-detail")],
      ],
    },
    {
      selector: `${group} > ${root}`,
      declarations: [
        ["flex", "none"],
        ["scroll-snap-align", "start"],
      ],
    },
  ],
})
