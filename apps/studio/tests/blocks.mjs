import assert from "node:assert/strict"
import { readdirSync, readFileSync } from "node:fs"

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

export async function checkBlocks(page, origin) {
  const blocks = blockIds()
  const components = ids("components")

  // The home page keeps the catalog shell but renders no gallery.
  await page.goto(origin + "/?profile=neutral")
  const nav = page.getByRole("navigation", { name: "Components", exact: true })
  await nav.getByRole("link").first().waitFor()
  assert.deepEqual(await linkIds(nav.getByRole("link")), components)
  assert.equal(await page.locator('[data-slot="block-gallery"]').count(), 0)
  await page.getByRole("searchbox", { name: "Search components" }).fill("input otp")
  assert.deepEqual(await linkIds(nav.getByRole("link")), ["input-otp"])

  // The Playground's default preview lists every block in packages/ui/src/blocks.
  await page.goto(origin + "/playground?profile=neutral")
  const gallery = page.locator('[data-slot="block-gallery"]')
  await gallery.waitFor({ state: "attached" })
  if (blocks.length) await gallery.locator("article").last().waitFor()
  assert.deepEqual(await linkIds(gallery.locator("article > a")), blocks)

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
        `[data-variant="${variant}"] [data-slot="code-block-line-content"]`,
      )
      await lines.first().waitFor()
      const code = await lines.evaluateAll((nodes) =>
        nodes.map((node) => (node.textContent === "\n" ? "" : node.textContent)).join("\n"),
      )
      assert.equal(code.trimEnd(), sources[index].trimEnd(), id + "/" + variant)
    }
  }
  console.log("Checked " + blocks.length + " blocks")
}
