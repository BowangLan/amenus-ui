import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"

import { validateProfile } from "../schema.ts"
import { cloneProfile, inspectProfilePaletteDependencies, translateProfile } from "../translate.ts"

const neutral = JSON.parse(readFileSync(new URL("../profiles/neutral.json", import.meta.url)))

test("clone Neutral into an independently valid runtime profile", () => {
  const before = structuredClone(neutral)
  const patch = { color: { primary: "#c03" } }
  const acme = cloneProfile(neutral, { id: "acme", name: "Acme" }, patch)
  assert.equal(validateProfile(acme).ok, true)
  assert.deepEqual(neutral, before)
  assert.notEqual(acme.control, neutral.control)
  assert.notEqual(acme.components.button, neutral.components.button)
  assert.equal(acme.color.primary, "#c03")
  assert.match(translateProfile(acme, { scope: acme.id }), /\[data-design-system="acme"\]/)
  assert.match(translateProfile(acme), /--primary: #c03;/)
})

test("a bare ID is not a profile, and cloning never hides an invalid profile or identity", () => {
  assert.throws(() => translateProfile({ id: "acme" }), /version: Missing|required property/)
  assert.throws(() => cloneProfile({ id: "acme" }, { id: "subbrand", name: "Subbrand" }), TypeError)
  assert.throws(() => cloneProfile(neutral, { id: "Neutral!", name: "Acme" }), /id:/)
  assert.throws(() => cloneProfile(neutral, { id: "neutral", name: "Acme" }), /new ID/)
})

test("solid action paint can differ from primary without changing the primary token", () => {
  const profile = cloneProfile(
    neutral,
    { id: "mono", name: "Monochrome" },
    {
      color: { primary: "#3855d6", action: "#222", actionForeground: "#eee" },
    },
  )
  const css = translateProfile(profile)
  assert.match(css, /--primary: #3855d6;/)
  assert.match(css, /--ui-action: #222;/)
  assert.match(css, /--ui-action-fg: #eee;/)
  assert.deepEqual(inspectProfilePaletteDependencies(profile)["--ui-action"], [])
  assert.deepEqual(inspectProfilePaletteDependencies(neutral)["--ui-action"], ["--primary"])
})
