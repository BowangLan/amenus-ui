import assert from "node:assert/strict"
import { traceImpact, inventory, impactUrl } from "../src/lib/impact.ts"

// Prefer direct consumers. For buttons, keep the joined controls, neighboring
// input, and a real labeled action in view even when the import graph grows.
function sample(matches, preferred, count) {
  const rank = ({ id }) => (preferred.includes(id) ? preferred.indexOf(id) : preferred.length)
  return [...matches]
    .sort((a, b) => rank(a) - rank(b) || a.path.length - b.path.length || a.id.localeCompare(b.id))
    .slice(0, count)
}

export function verificationPlan(data, item, mode, profile, block) {
  const allProfiles = Object.keys(data.impact.values)
  assert(
    !profile || allProfiles.includes(profile),
    "Unknown profile. Choose " + allProfiles.join(", "),
  )
  const full = mode === "full"
  const quick = mode === "quick"
  const profiles = full ? allProfiles : [profile ?? "neutral"]
  const isBlock = Object.hasOwn(data.impact.blocks, item)
  assert(
    full || isBlock || Object.values(inventory(data)).flat().includes(item),
    "Unknown verification target. See pnpm impact list.",
  )
  const reports = profiles.flatMap((system) =>
    ["light", "dark"].map((scheme) => {
      const dark = scheme === "dark"
      const report = traceImpact(data, item, system, dark)
      const url = impactUrl(item, system, dark)
      if (full) return { ...report, url }
      const button =
        report.components.some((x) => x.id === "button") &&
        ["button", ".ui-button", ".ui-control-sm"].includes(item)
      const components = sample(
        report.components,
        [item, ...(button ? ["button", "button-group", "input"] : [])],
        quick ? 1 : 3,
      )
      const blocks = sample(
        report.blocks,
        [block, item, ...(button ? ["build-monitor", "team-access"] : [])],
        quick ? 1 : 2,
      )
      const docs = components.length || blocks.length ? [] : report.docs
      return {
        ...report,
        url,
        components,
        blocks,
        docs,
        matched: {
          components: report.components.length,
          blocks: report.blocks.length,
          docs: report.docs.length,
        },
      }
    }),
  )
  assert(
    reports.some((r) => r.components.length + r.blocks.length + r.docs.length),
    "No preview consumers. Use --full for global changes.",
  )
  if (block)
    assert(
      reports.some((r) => r.blocks.some((b) => b.id === block)),
      "The requested block is not a consumer of " + item,
    )
  return reports
}

export function captureJobs(reports, widths) {
  const jobs = new Map()
  for (const report of reports) {
    const { scheme, profile } = report
    function add(route, id, selector) {
      const key = scheme + route
      if (!jobs.has(key)) jobs.set(key, { route, scheme, views: new Map() })
      const { views } = jobs.get(key)
      for (const width of widths) {
        const view = profile + "-" + width
        if (!views.has(view)) views.set(view, { profile, width, shots: [] })
        const prefix = profile + "-" + scheme + "-" + (widths.length === 1 ? "" : width + "-")
        views.get(view).shots.push({ id, selector, file: prefix + id + ".png" })
      }
    }
    for (const { id } of report.docs) {
      if (id === "catalog") add("/", id, '[data-slot="sidebar-wrapper"]')
      if (id === "stage")
        add("/components/button", id, "#root > div:has([aria-label='Live component stage'])")
    }
    for (const { id } of report.blocks)
      add("/", "block-" + id, `article:has(> a[href="/blocks/${id}"])`)
    for (const { id } of report.components)
      add("/components/" + id, "component-" + id, '[aria-label="Live component stage"]')
  }
  return [...jobs.values()].map((job) => ({ ...job, views: [...job.views.values()] }))
}
