import { defineRecipe, token, type Declaration } from "#system/recipes/define"

const slot = (name: string) => `[data-slot="avatar${name ? `-${name}` : ""}"]`
const size = (value: string): Declaration[] => [
  ["width", value],
  ["height", value],
]
const circle: Declaration[] = [["border-radius", "9999px"]]
const center: Declaration[] = [
  ["align-items", "center"],
  ["justify-content", "center"],
]
const sizeOf = (name: "" | "-sm" | "-lg") => token(`--ui-avatar${name}`)
const textOf = (name: "" | "-sm" | "-lg") => token(`--ui-avatar-text${name}`)
const ring: Declaration[] = [["box-shadow", "0 0 0 var(--ui-avatar-ring) var(--background)"]]
const fallback: Declaration[] = [
  ["display", "flex"],
  ...center,
  ...circle,
  ["background-color", token("--muted")],
  ["color", token("--foreground")],
  ["font-size", textOf("")],
  ["font-weight", token("--ui-medium")],
  ["line-height", "1"],
]
const truncate: Declaration[] = [
  ["display", "block"],
  ["overflow", "hidden"],
  ["text-overflow", "ellipsis"],
  ["white-space", "nowrap"],
]

export const avatarRecipe = defineRecipe({
  slots: {
    root: {
      selector: slot(""),
      base: [
        ["position", "relative"],
        ["display", "flex"],
        ...size(sizeOf("")),
        ["flex-shrink", "0"],
        ...circle,
        ["user-select", "none"],
      ],
    },
    image: {
      selector: slot("image"),
      base: [["aspect-ratio", "1"], ...size("100%"), ...circle, ["object-fit", "cover"]],
    },
    fallback: { selector: slot("fallback"), base: [...fallback, ...size("100%")] },
    badge: {
      selector: slot("badge"),
      base: [
        ["position", "absolute"],
        ["right", "0"],
        ["bottom", "0"],
        ["z-index", "10"],
        ["display", "inline-flex"],
        ...center,
        ...circle,
        ["background-color", token("--primary")],
        ["color", token("--primary-foreground")],
        ["background-blend-mode", "color"],
        ["box-shadow", "0 0 0 2px var(--background)"],
        ["user-select", "none"],
      ],
    },
    group: { selector: slot("group"), base: [["display", "flex"]] },
    count: {
      selector: slot("group-count"),
      base: [
        ["position", "relative"],
        ["flex-shrink", "0"],
        ...size(sizeOf("")),
        ...fallback,
        ...ring,
      ],
    },
    button: {
      selector: "[data-recipe-avatar-button]",
      base: [
        ["display", "flex"],
        ["min-width", "0"],
        ["align-items", "center"],
        ["gap", token("--ui-space-row")],
        ["border-radius", token("--ui-radius-md")],
        ["text-align", "start"],
      ],
    },
    details: {
      selector: slot("details"),
      base: [
        ["display", "block"],
        ["min-width", "0"],
      ],
    },
    name: { selector: slot("name"), base: [...truncate, ["font-weight", token("--ui-medium")]] },
    description: {
      selector: slot("description"),
      base: [
        ...truncate,
        ["font-size", token("--ui-text-xs")],
        ["line-height", token("--ui-text-xs-leading")],
        ["color", token("--muted-foreground")],
      ],
    },
  },
  variants: {
    size: {
      slot: "root",
      attribute: "data-size",
      options: { default: [], sm: size(sizeOf("-sm")), lg: size(sizeOf("-lg")) },
    },
    tint: {
      slot: "fallback",
      attribute: "data-tint",
      options: {
        1: [["background-color", token("--ui-avatar-1")]],
        2: [["background-color", token("--ui-avatar-2")]],
        3: [["background-color", token("--ui-avatar-3")]],
      },
    },
  },
  defaults: { size: "default" },
  states: [
    {
      selector: `${slot("")}::after`,
      declarations: [
        ["content", '""'],
        ["position", "absolute"],
        ["inset", "0"],
        ...circle,
        ["border", "1px solid var(--border)"],
        ["mix-blend-mode", "darken"],
      ],
    },
    {
      selector: `${slot("")}::after`,
      scope: '(.dark:not(.light)) to (.light, :is(.system, [data-color-scheme="system"]))',
      declarations: [["mix-blend-mode", "lighten"]],
    },
    {
      selector: `${slot("")}::after`,
      scope: '(:is(.system, [data-color-scheme="system"]):not(.light, .dark)) to (.light, .dark)',
      media: "(prefers-color-scheme: dark)",
      declarations: [["mix-blend-mode", "lighten"]],
    },
    {
      selector: `${slot("")}[data-size="sm"] ${slot("fallback")}`,
      declarations: [["font-size", textOf("-sm")]],
    },
    {
      selector: `${slot("")}[data-size="lg"] ${slot("fallback")}`,
      declarations: [["font-size", textOf("-lg")]],
    },
    {
      selector: `${slot("")}:is([data-size="sm"], [data-size="default"]) ${slot("badge")}`,
      declarations: size("calc(var(--spacing) * 2)"),
    },
    {
      selector: `${slot("")}[data-size="lg"] ${slot("badge")}`,
      declarations: size("calc(var(--spacing) * 3)"),
    },
    {
      selector: `${slot("")}[data-size="sm"] ${slot("badge")} > svg`,
      declarations: [["display", "none"]],
    },
    {
      selector: `${slot("")}:is([data-size="default"], [data-size="lg"]) ${slot("badge")} > svg`,
      declarations: size("calc(var(--spacing) * 2)"),
    },
    {
      selector: `${slot("badge")}[data-online]`,
      declarations: [["background-color", token("--success-solid")]],
    },
    {
      selector: `[data-slot="card"] ${slot("badge")}[data-online]`,
      declarations: [["box-shadow", "0 0 0 2px var(--card)"]],
    },
    {
      selector: `${slot("")}[data-size="lg"] ${slot("badge")}[data-online]`,
      declarations: size("30%"),
    },
    {
      selector: `${slot("group")} > :not(:last-child)`,
      declarations: [["margin-inline-end", "calc(var(--ui-avatar-overlap) * -1)"]],
    },
    { selector: `${slot("group")} > ${slot("")}`, declarations: ring },
    { selector: `${slot("group-count")} > svg`, declarations: size("calc(var(--spacing) * 4)") },
    ...(["sm", "lg"] as const).flatMap((name) => [
      {
        selector: `${slot("group")}:has([data-size="${name}"]) ${slot("group-count")}`,
        declarations: [...size(sizeOf(`-${name}`)), ["font-size", textOf(`-${name}`)] as const],
      },
      {
        selector: `${slot("group")}:has([data-size="${name}"]) ${slot("group-count")} > svg`,
        declarations: size(`calc(var(--spacing) * ${name === "sm" ? 3 : 5})`),
      },
    ]),
    {
      selector: `${"[data-recipe-avatar-button]"}:focus-visible`,
      declarations: [["outline-color", token("--ring")]],
    },
  ],
})
