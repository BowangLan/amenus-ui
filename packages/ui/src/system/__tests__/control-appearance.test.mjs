import assert from "node:assert/strict"
import test from "node:test"

import chatgpt from "../profiles/chatgpt.json" with { type: "json" }
import cult from "../profiles/cult.json" with { type: "json" }
import linear from "../profiles/linear.json" with { type: "json" }
import framer from "../profiles/framer.json" with { type: "json" }
import vercel from "../profiles/vercel.json" with { type: "json" }
import { validateProfile } from "../schema.ts"
import { translateProfile, withTokens } from "../translate.ts"

test("typed button treatments retain intent colors and gate press motion", () => {
  const css = translateProfile(cult, { scope: "fixture" })
  assert.match(css, /--_ui-button-appearance-pressed-scale: 0.99;/)
  assert.match(
    css,
    /@media \(prefers-reduced-motion: no-preference\)\s*\{\s*\.ui-button:active:not\(:disabled, \[aria-disabled="true"\], \[data-disabled\]\)/,
  )
  assert.match(
    css,
    /background-color: var\(--intent-tint, var\(--_ui-button-appearance-soft-fill\)\)/,
  )
  assert.match(css, /&\.ui-danger \{ box-shadow: none; \}/)
  assert.match(
    css,
    /\[data-variant="default"\] \.ui-tab\[data-active\]\s*\{\s*background-color: var\(--_ui-tabs-active-fill\)/,
  )
  const tweaked = withTokens(cult, {
    components: { button: { appearance: { pressedScale: 0.97 } } },
  })
  assert.match(translateProfile(tweaked), /--_ui-button-appearance-pressed-scale: 0.97;/)
})

test("outlines and fields emit adaptive, narrowly scoped appearance", () => {
  const outline = translateProfile(chatgpt, { scope: "fixture" })
  assert.match(
    outline,
    /--outline-color: var\(--intent-border, var\(--_ui-button-appearance-outline-hover-stroke\)\)/,
  )
  assert.match(outline, /outline-offset: var\(--_ui-button-appearance-quiet-focus-offset\)/)
  assert.match(translateProfile(framer), /--_ui-field-rest-border-color: transparent;/)
  assert.match(
    outline,
    /\.ui-button-group > \.ui-button\.ui-outline \{ border: var\(--_ui-button-outline-frame-stroke-width\) solid var\(--outline-color\); box-shadow: none;/,
  )
  const field = translateProfile(vercel)
  assert.match(field, /--_ui-field-frame-focus-color:[^;]*rgb\(0 0 0 \/ 34%\)/)
  assert.match(field, /--_ui-field-frame-focus-color:[^;]*rgb\(255 255 255 \/ 51%\)/)
  assert.match(
    field,
    /:is\(\.ui-entry, \.ui-field-group, \.ui-picker\)\s*\{[^}]*border: 0 solid transparent;[^}]*box-shadow: 0 0 0 var\(--_ui-field-frame-stroke-width\) var\(--input\);/,
  )
  assert.match(field, /--_ui-field-focus-halo: 0 0 0 4px rgb\(0 0 0 \/ 16%\);/)
  assert.match(field, /--_ui-field-focus-halo: 0 0 0 4px rgb\(255 255 255 \/ 24%\);/)
  assert.match(
    field,
    /box-shadow: 0 0 0 var\(--_ui-field-frame-stroke-width\) var\(--_ui-field-frame-focus-color\), var\(--_ui-field-focus-halo\);/,
  )
})

test("appearance can't inject selectors or undocumented CSS values", () => {
  for (const appearance of [{ selector: ".ui-button" }, { ghostHoverFill: "red; display: none" }]) {
    const data = structuredClone(cult)
    data.components.button.appearance = appearance
    assert.equal(validateProfile(data).ok, false)
  }
})

test("Linear picker and action menu restore typed visual details", () => {
  const css = translateProfile(linear, { scope: "fixture" })
  assert.match(css, /text-rendering: var\(--_ui-picker-appearance-text-rendering\);/)
  assert.match(css, /--_ui-picker-appearance-text-rendering: optimizeLegibility;/)
  assert.match(
    css,
    /\[data-placeholder\] \{ --muted-foreground: var\(--_ui-picker-appearance-placeholder\);/,
  )
  assert.match(css, /--_ui-action-menu-appearance-scroll-padding-block: 8px;/)
  assert.match(css, /scrollbar-width: var\(--_ui-action-menu-appearance-scrollbar-width\);/)
  assert.match(
    css,
    /:not\(\.ui-menu-choice-end\) \{ padding-inline-end: var\(--_ui-action-menu-appearance-item-padding-end\)/,
  )
  assert.match(css, /--_ui-action-menu-appearance-check-stroke-width: 2.25;/)
  assert.match(translateProfile(chatgpt), /--_ui-picker-appearance-alternate-weight: 500;/)
})

test("tabs keep the line variant out of the active treatment and toggle keeps group seams", () => {
  const chat = translateProfile(chatgpt)
  const lin = translateProfile(linear)
  assert.match(chat, /\[data-variant="default"\] \.ui-tab\[data-active\]/)
  assert.doesNotMatch(chat, /\[data-variant="line"\].*ui-tab/)
  assert.match(chat, /--_ui-tabs-active-active-weight: 500;/)
  assert.match(lin, /--_ui-tabs-active-stroke-width: (?:0.5|1)px;/)
  assert.match(lin, /--_compact-toggle-radius: 6px;/)
  assert.match(chat, /\.ui-toggle-outline\.ui-control-default:not\(\[data-spacing="0"\]\)/)
  assert.match(chat, /var\(--intent-ink, var\(--_ui-toggle-appearance-pressed-ink\)\)/)
})

test("ChatGPT ordinary menus retain geometry without restyling action menus", () => {
  const css = translateProfile(chatgpt, { scope: "chatgpt-example" })
  assert.match(css, /--_ui-ordinary-menu-submenu-offset: -3px;/)
  assert.match(css, /--_ui-ordinary-menu-submenu-context-offset: 4px;/)
  assert.match(css, /--_ui-ordinary-menu-submenu-dropdown-min-width: 144px;/)
  assert.match(css, /\[data-slot="context-menu-sub-content"\]:not\(\.ui-action-menu\)/)
  assert.match(css, /\.ui-menu-item:not\(:is\(\.ui-menu, \.ui-menu-scope\) \*\)/)
  assert.match(
    css,
    /\[role="option"\]\[aria-selected="true"\] \{ font-weight: var\(--_ui-ordinary-menu-selected-option-weight\);/,
  )
  assert.doesNotMatch(translateProfile(linear), /--_ui-ordinary-menu/)
})

test("ChatGPT icon-only buttons and Cult card paint preserve their scoped overrides", () => {
  const chat = translateProfile(chatgpt)
  const css = translateProfile(cult)
  assert.match(
    chat,
    /&\.ui-control-icon\.ui-control-xs \{ --control-icon: var\(--_ui-button-appearance-icon-only-xs-size\);/,
  )
  assert.match(
    chat,
    /&\.ui-control-icon\.ui-ghost \{ color: var\(--intent-ink, var\(--_ui-button-appearance-icon-only-ghost-ink\)\);/,
  )
  assert.match(css, /--_ui-card-frame-background: light-dark\(#fff, #1e1e1e\);/)
  assert.match(css, /box-shadow: var\(--_ui-card-frame-shadow\);/)
})
