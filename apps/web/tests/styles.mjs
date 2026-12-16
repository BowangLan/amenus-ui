import assert from "node:assert/strict"

// Let the browser resolve relative units, color functions and scoped aliases
// in the same context as the control, independently of its consuming recipe.
export async function expectStyle(selector, expected, page, pseudo = null) {
  const [actual, resolved] = await page
    .locator(selector)
    .first()
    .evaluate(
      (el, { expected, pseudo }) => {
        const probe = document.createElement("div")
        probe.style.cssText = "position:fixed; visibility:hidden; pointer-events:none"
        const style = getComputedStyle(el)
        probe.style.fontSize = style.fontSize
        const actual = {}
        const resolved = {}
        for (const [key, value] of Object.entries(expected)) {
          actual[key] = getComputedStyle(el, pseudo)[key]
          if (!value.startsWith("--")) {
            resolved[key] = value
            continue
          }
          const declaration = style.getPropertyValue(value).trim()
          if (!declaration) throw new Error("Missing " + value)
          probe.style[key] = declaration
        }
        document.body.append(probe)
        for (const key of Object.keys(expected)) resolved[key] ??= getComputedStyle(probe)[key]
        probe.remove()
        return [actual, resolved]
      },
      { expected, pseudo },
    )
  assert.deepEqual(actual, resolved, selector + (pseudo ?? "") + " " + JSON.stringify(expected))
}

export async function lengths(page, names) {
  const values = await page.evaluate((names) => {
    const probe = document.createElement("div")
    probe.style.position = "fixed"
    document.body.append(probe)
    const result = {}
    for (const name of names) {
      probe.style.width = "var(--ui-" + name + ", 0px)"
      result[name] = parseFloat(getComputedStyle(probe).width)
    }
    probe.remove()
    return result
  }, names)
  for (const name of names) assert.ok(values[name] > 0, "--ui-" + name)
  return values
}

export async function controlSizes(page) {
  const sizes = await lengths(page, ["control-xs", "control-sm", "control", "control-lg"])
  const heights = {
    xs: sizes["control-xs"],
    sm: sizes["control-sm"],
    default: sizes.control,
    lg: sizes["control-lg"],
  }
  assert.deepEqual(
    Object.values(heights),
    Object.values(heights).sort((a, b) => a - b),
  )
  return heights
}
