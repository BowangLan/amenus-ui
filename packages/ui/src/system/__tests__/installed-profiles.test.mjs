import assert from "node:assert/strict"
import { readFileSync, readdirSync } from "node:fs"
import test from "node:test"

import { assertValidProfile } from "../schema.ts"
import { translateProfile } from "../translate.ts"

const directory = new URL("../profiles/", import.meta.url)
const expected = [
  "chatgpt",
  "cult",
  "cursor",
  "framer",
  "linear",
  "luma",
  "neutral",
  "notion",
  "t3code",
  "vercel",
  "youtube",
]

test("all installed JSON profiles validate and translate independently", () => {
  assert.deepEqual(
    readdirSync(directory)
      .filter((file) => file.endsWith(".json"))
      .map((file) => file.slice(0, -5))
      .sort(),
    expected,
  )
  for (const id of expected) {
    const profile = JSON.parse(readFileSync(new URL(id + ".json", directory), "utf8"))
    assert.equal(profile.id, id)
    assertValidProfile(profile)
    const css = translateProfile(profile, { scope: id })
    assert.ok(css.includes('[data-design-system="' + id + '"]'))
    assert.match(css, /--background:/)
    assert.ok(!css.includes("undefined"))
  }
})
