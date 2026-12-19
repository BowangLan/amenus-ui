import { defineRecipe, token, type Declaration } from "#system/recipes/define"

const root = ".ui-alert"
const title = '[data-slot="alert-title"]'
const description = '[data-slot="alert-description"]'
const variant = (name: string) => `[data-slot="alert-${name}"]`
const links = `:is(${title}, ${description}) a`

export const alertRecipe = defineRecipe({
  slots: {
    root: {
      selector: root,
      base: [
        ["position", "relative"],
        ["display", "grid"],
        ["width", "100%"],
        ["gap", "calc(var(--spacing) * .5)"],
        ["text-align", "left"],
        ["font-size", token("--ui-text")],
        ["line-height", token("--ui-leading")],
        ["padding", "var(--ui-space-row) var(--ui-space-group)"],
        ["border-radius", token("--radius")],
        ["background-color", "var(--intent-tint, var(--card))"],
        ["border-width", "1px"],
        ["border-color", "var(--intent-border, var(--border))"],
        ["color", "var(--intent-ink, var(--card-foreground))"],
      ],
    },
    title: {
      selector: title,
      base: [
        ["font-weight", token("--ui-medium")],
        ["text-wrap", "balance"],
      ],
    },
    description: {
      selector: description,
      base: [
        ["font-size", token("--ui-text-xs")],
        ["line-height", token("--ui-text-xs-leading")],
        ["overflow-wrap", "anywhere"],
        ["text-wrap", "balance"],
        ["color", "var(--intent-ink, var(--muted-foreground))"],
      ],
    },
    action: {
      selector: variant("action"),
      base: [
        ["position", "absolute"],
        ["top", "calc(var(--spacing) * 2)"],
        ["right", "calc(var(--spacing) * 2)"],
      ],
    },
  },
  variants: {
    variant: { slot: "root", attribute: "data-variant", options: { default: [], destructive: [] } },
  },
  defaults: { variant: "default" },
  states: [
    {
      selector: `${root}:has(${variant("action")})`,
      declarations: [["padding-right", "calc(var(--spacing) * 18)"]],
    },
    {
      selector: `${root}:has(> svg)`,
      declarations: [
        ["grid-template-columns", "auto 1fr"],
        ["column-gap", token("--ui-alert-gap")],
      ],
    },
    {
      selector: `${root} > svg`,
      declarations: [
        ["grid-row", "span 2 / span 2"],
        ["translate", "0 calc(var(--spacing) * .5)"],
        ["color", "currentColor"],
      ],
    },
    {
      selector: `${root} > svg:not([class*="size-"])`,
      declarations: [
        ["width", "calc(var(--spacing) * 3.5)"],
        ["height", "calc(var(--spacing) * 3.5)"],
      ],
    },
    { selector: `${root}:has(> svg) ${title}`, declarations: [["grid-column-start", "2"]] },
    {
      selector: links,
      declarations: [
        ["text-decoration-line", "underline"],
        ["text-decoration-color", "color-mix(in oklab, currentColor 40%, transparent)"],
        ["text-underline-offset", "4px"],
      ] satisfies Declaration[],
    },
    {
      selector: `${links}:hover`,
      declarations: [
        ["text-decoration-color", "currentColor"],
        ["color", token("--foreground")],
      ],
    },
    {
      selector: `${description} p:not(:last-child)`,
      declarations: [["margin-bottom", "calc(var(--spacing) * 4)"]],
    },
    { selector: description, media: "(width >= 48rem)", declarations: [["text-wrap", "pretty"]] },
  ],
})
