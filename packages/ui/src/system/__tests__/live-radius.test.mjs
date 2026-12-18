import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"
import { inspectProfileTokens, translateProfile, withTokens } from "../translate.ts"

const profile = (id) =>
  JSON.parse(readFileSync(new URL("../profiles/" + id + ".json", import.meta.url), "utf8"))

test("the directly linked action radius follows public CSS controls; literal pills do not", () => {
  const neutral = profile("neutral")
  const patched = withTokens(neutral, { radius: { control: "17px" } })
  for (const values of Object.values(inspectProfileTokens(patched))) {
    assert.equal(values["--radius"], "17px")
    assert.equal(values["--ui-action-radius"], "var(--ui-control-radius)")
  }
  assert.match(translateProfile(patched), /--ui-action-radius: var\(--ui-control-radius\);/)
  for (const id of ["linear", "luma"]) {
    const pill = withTokens(profile(id), { radius: { control: "17px" } })
    for (const values of Object.values(inspectProfileTokens(pill))) {
      assert.equal(values["--ui-action-radius"], "9999px")
    }
  }
})
