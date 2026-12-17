declare module "virtual:catalog-meta" {
  const items: import("../index-catalog-meta").CatalogItemMeta[]
  export default items
}

declare module "virtual:block-meta" {
  const blocks: import("../index-catalog-meta").BlockMeta[]
  export default blocks
}
