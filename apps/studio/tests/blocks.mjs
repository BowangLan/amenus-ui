import assert from "node:assert/strict"
import { readdirSync, readFileSync } from "node:fs"
import { blockGroups } from "../src/components/showcase/block-groups.ts"

const root = new URL("../../../packages/ui/src/", import.meta.url)
const ids = (dir) =>
  readdirSync(new URL(dir, root))
    .filter((name) => name.endsWith(".tsx"))
    .map((name) => name.slice(0, -4))
    .sort()
const linkIds = (locator) =>
  locator.evaluateAll((links) => links.map((link) => link.pathname.split("/").at(-1)).sort())

// Blocks are folders of variants: blocks/<block>/<variant>.tsx.
const blockIds = () =>
  readdirSync(new URL("blocks", root), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort()

async function checkGalleryRows(page) {
  const horizontalWidths = new Map()
  await page.evaluate(() => document.fonts.ready)
  for (const group of blockGroups) {
    if (group.layout !== "horizontal") continue
    const row = page.locator(`#block-group-${group.id} + [data-layout="horizontal"]`)
    for (const id of Object.keys(group.blockWidths ?? {})) {
      assert.ok(group.blocks.includes(id), `Unknown width override for ${id} in ${group.id}`)
    }
    const widths = group.blocks.map((id) => group.blockWidths?.[id] ?? group.width ?? "24rem")
    const frames = await row.evaluate((list, widths) => {
      const probe = document.createElement("div")
      probe.style.flexShrink = "0"
      probe.style.maxWidth = "min(100%, 85vw)"
      list.append(probe)
      const frames = Array.from(list.querySelectorAll(":scope > article > div"), (frame, i) => {
        probe.style.width = widths[i]
        return { width: frame.offsetWidth, expected: probe.offsetWidth, height: frame.offsetHeight }
      })
      probe.remove()
      return frames
    }, widths)
    assert.equal(frames.length, group.blocks.length, group.id)
    for (const [i, frame] of frames.entries()) {
      assert.equal(frame.width, frame.expected, group.blocks[i])
      horizontalWidths.set(group.blocks[i], frame.width)
      assert.equal(frame.height, frames[0].height, group.id)
    }
  }
  return horizontalWidths
}

async function checkProfileLayout(page, id, variant, horizontalWidth) {
  const row = page.locator(`section[data-variant="${variant}"] > [role="region"]`)
  const { width, scrollWidth, frames } = await row.evaluate((list) => ({
    width: list.clientWidth,
    scrollWidth: list.scrollWidth,
    frames: Array.from(list.children, (item) => ({ width: item.offsetWidth, top: item.offsetTop })),
  }))
  assert.ok(frames.length > 1, id)
  if (horizontalWidth === undefined) {
    assert.equal(scrollWidth, width, id + "/" + variant + " profile previews overflow horizontally")
  }
  for (const [i, frame] of frames.entries()) {
    assert.equal(frame.width, horizontalWidth ?? width, id + "/" + variant)
    if (i)
      assert.equal(
        frame.top === frames[i - 1].top,
        horizontalWidth !== undefined,
        id + "/" + variant,
      )
  }
}

export async function checkBlocks(page, origin) {
  const blocks = blockIds()
  const components = ids("components")

  // The home page and the Playground share the grouped gallery.
  await page.goto(origin + "/?profile=neutral")
  const nav = page.getByRole("navigation", { name: "Components", exact: true })
  await nav.getByRole("link").first().waitFor()
  assert.deepEqual(await linkIds(nav.getByRole("link")), components)
  const horizontalWidths = await checkGalleryRows(page)
  await page.getByRole("searchbox", { name: "Search components" }).fill("input otp")
  assert.deepEqual(await linkIds(nav.getByRole("link")), ["input-otp"])

  // The Playground's default preview lists every block in packages/ui/src/blocks.
  await page.goto(origin + "/playground?profile=neutral")
  const gallery = page.locator('[data-slot="block-gallery"]')
  await gallery.waitFor({ state: "attached" })
  if (blocks.length) await gallery.locator("article").last().waitFor()
  assert.deepEqual(await linkIds(gallery.locator("article > a")), blocks)

  const viewport = page.viewportSize()
  await page.setViewportSize({ width: 375, height: 800 })
  await checkGalleryRows(page)
  await page.setViewportSize(viewport)

  for (const id of blocks) {
    await page.goto(origin + "/blocks/" + id)
    const variants = ids("blocks/" + id + "/")
    const sources = variants.map((variant) =>
      readFileSync(new URL("blocks/" + id + "/" + variant + ".tsx", root), "utf8"),
    )
    const expected = [
      ...new Set(
        sources.flatMap((source) =>
          Array.from(source.matchAll(/@amenus\/ui\/components\/([\w-]+)/g), (match) => match[1]),
        ),
      ),
    ].sort()
    const used = page.getByRole("navigation", { name: "Components used" })
    await used.waitFor()
    assert.deepEqual(await linkIds(used.getByRole("link")), expected, id)
    for (const [index, variant] of variants.entries()) {
      const lines = page.locator(
        `section[data-variant="${variant}"] [data-slot="code-block-line-content"]`,
      )
      await lines.first().waitFor()
      await checkProfileLayout(page, id, variant, horizontalWidths.get(id))
      const code = await lines.evaluateAll((nodes) =>
        nodes.map((node) => (node.textContent === "\n" ? "" : node.textContent)).join("\n"),
      )
      assert.equal(code.trimEnd(), sources[index].trimEnd(), id + "/" + variant)
    }
  }
  console.log("Checked " + blocks.length + " blocks")
}
