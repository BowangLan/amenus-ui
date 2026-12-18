import assert from "node:assert/strict"
import { test } from "node:test"
import { inspectProfileTokens } from "../../../packages/ui/src/system/translate.ts"
import { discoverProfiles } from "../../../scripts/profiles.mts"
import { indexSources } from "../index-system-map.ts"
import { captureJobs, verificationPlan } from "./verification-plan.mjs"

const data = indexSources()
const ids = (matches) => matches.map((match) => match.id)
const files = (jobs) =>
  jobs.flatMap((job) => job.views.flatMap((view) => view.shots.map((shot) => shot.file)))

test("quick and affected checks stay on neutral in both schemes", () => {
  for (const mode of ["quick", "affected"]) {
    const reports = verificationPlan(data, "button", mode)
    assert.deepEqual(
      reports.map((r) => [r.profile, r.scheme]),
      [
        ["neutral", "light"],
        ["neutral", "dark"],
      ],
    )
    for (const report of reports) {
      assert.deepEqual(
        ids(report.components),
        mode === "quick" ? ["button"] : ["button", "button-group", "input"],
      )
      assert.deepEqual(
        ids(report.blocks),
        mode === "quick" ? ["build-monitor"] : ["build-monitor", "team-access"],
      )
    }
    const names = files(captureJobs(reports, [1440, 375]))
    assert.equal(new Set(names).size, mode === "quick" ? 8 : 20)
    assert(names.includes("neutral-dark-375-block-build-monitor.png"))
  }
})
test("explicit blocks and CSS roles choose real consumers", () => {
  const reports = verificationPlan(data, "button", "quick", "neutral", "team-access")
  assert.deepEqual(ids(reports[0].blocks), ["team-access"])
  assert.deepEqual(ids(verificationPlan(data, "build-monitor", "quick")[0].blocks), [
    "build-monitor",
  ])
  assert.deepEqual(ids(verificationPlan(data, "--ui-sidebar-gap", "quick")[0].components), [
    "sidebar",
  ])
  assert.throws(() => verificationPlan(data, "button", "affected", "no-such-profile"))
  assert.throws(() => verificationPlan(data, "button", "quick", undefined, "no-such-block"))
  assert.throws(() => verificationPlan(data, "bad-target", "quick"))
})
test("only explicit full runs expand the matrix and share route loads", () => {
  const reports = verificationPlan(data, "all", "full")
  const profiles = Object.keys(data.impact.values)
  assert.equal(reports.length, profiles.length * 2)
  const jobs = captureJobs(reports, [1440])
  const names = files(jobs)
  assert.equal(new Set(names).size, names.length)
  assert.equal(
    names.length,
    reports.length *
      (Object.keys(data.components).length +
        Object.keys(data.impact.blocks).length +
        Object.keys(data.impact.docs).length),
  )
  const buttons = jobs.filter((job) => job.route === "/components/button")
  assert.equal(buttons.length, 2)
  for (const job of buttons) assert.equal(job.views.length, profiles.length)
  assert(names.includes("neutral-dark-component-button.png"))
  assert(names.includes("neutral-light-stage.png"))
})

test("impact preserves the source and all four JSON profile quadrants", () => {
  for (const profile of discoverProfiles()) {
    const { id } = profile
    const tokens = inspectProfileTokens(profile)
    for (const [mode, table] of [
      ["light", "values"],
      ["dark", "darkValues"],
      ["retina", "retina"],
      ["retinaDark", "retinaDark"],
    ]) {
      assert.deepEqual(data.impact[table][id], tokens[mode], id + " " + mode)
    }
  }
})
