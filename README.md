# Amenus UI

A pnpm and Turborepo workspace for a shadcn component library using Base UI and source registry. Amenus UI Studio (`@amenus/studio`) is the Vite workbench in `apps/studio`. It previews components from `@amenus/ui` in `packages/ui`.

**The profile specification documents design intent. The profile configuration implements it. The design system guarantees its correct propagation.**

The [design system guide](docs/design-systems.md) explains how components consume roles. Use the [profile specification](docs/profile-spec.md) to record decisions, the [cloning workflow](docs/profile-cloning.md) to adapt a reference, and the [roadmap](docs/roadmap.md#design-system-profiles) to find each profile’s sources and review criteria.

See the [component roadmap](docs/roadmap.md) for planned components and the workflow from upstream import to release.

Start with the [foundation guides](http://localhost:3000/foundation/getting-started) in Studio (organized under **Overview** and **System foundations**) to set up the library, explore all four layers, try interactive playgrounds for color, spacing, geometry, overlays, and conversation surfaces, and author new components. See [mounting the guides](packages/foundation-docs/README.md) to reuse `@amenus/foundation-docs` in another workspace app.

The homepage shows interactive **Blocks**. Search by block or component name, then open **Source** to see the example, copy its TSX and visit its component previews. The sidebar lists individual components by category.

Open the [Playground](http://localhost:3000/playground) to edit tokens while previewing blocks or a single component. Edits apply across Studio in the current tab and survive reloads. Each profile has separate light and dark edits. Use **Edited** to review changes, **Copy CSS** to export the current overrides, or **Reset** to clear them. Profile source files stay unchanged.

Open **Impact** at [`/impact`](http://localhost:3000/impact) to trace a token, role, recipe or helper to live components and blocks. Run `pnpm impact --ui-check` for the same paths in the terminal. The [visual review workflow](docs/impact.md) covers before-and-after screenshots.

To add a block, default-export a React component from `packages/ui/src/blocks/<id>.tsx` and import its primitives from `@amenus/ui/components/<name>`. Studio discovers its preview and source automatically. Set its gallery position in [blocks.ts](apps/studio/src/components/showcase/blocks.ts) and add a roadmap entry. The block checks in `pnpm test:systems` verify the gallery, source views and coverage of every shared component.

Keep presentation in the shared components. Blocks use `className` for layout, including grid tracks, gaps, alignment and available space. Use component props for density, emphasis and state. For example, `<Item size="compact">` and `<Label variant="row">` share the same row height and touch behavior. Keep content-specific rendering such as chart shapes or an illustration in its block. Run `pnpm check:architecture` to catch common styling overrides.

Use the **Design system** picker to preview a profile in either scheme. Use `pnpm verify button --quick` for design iteration and `pnpm verify button --affected` for targeted verification. Both default to neutral. See the [verification workflow](docs/impact.md) for baselines, named profiles and full regression.

## Develop

Use Node.js 22.13+ and the pnpm version pinned in `package.json`.

```sh
pnpm install
pnpm dev
```

Studio runs at http://localhost:3000. To enable the React Scan overlay, use `pnpm dev:scan` in place of `pnpm dev`.

### Review the JSON profile migration

The preview engine uses the same translator for prebuilt CSS, the registry, and the runtime provider. The default is still the legacy engine while the profile differences are reviewed.

```sh
AMENUS_PROFILE_ENGINE=json pnpm dev
AMENUS_PROFILE_ENGINE=json pnpm registry:build
```

Studio’s profile picker, Playground, System Map, Impact, and Anatomy inspect the JSON-generated styles in this mode. Playground CSS edits are still local previews; make durable design decisions in the independent profile JSON. Open `/json-parity` in the default engine to compare the legacy and JSON recipes, or in JSON mode to compare the static and runtime paths. See the [migration status](docs/json-profile-migration-status.md) for outstanding recipe and parity work.

Run the design system tests, lint, format verification, type checking, and React Doctor with `pnpm check`. The browser tests use Chrome or the executable at `CHROME_PATH`. Run them separately with `pnpm test:systems` on neutral or `pnpm test:systems --all-profiles` for all installed profiles. Use `pnpm format` to apply Oxfmt and `pnpm run doctor` to run React Doctor on its own. The scan runs locally with score uploads and dependency lookups disabled.

## Components and registry

1. Add shadcn primitives from the Studio workspace with `pnpm exec shadcn add <component> --cwd apps/studio`. The app's `components.json` maps `aliases.ui` to the shared package.
2. Put custom components in `packages/ui/src/components/`. Add distributable components to `registry.json` under `items`. Each `items[].files[].path` points to the source file. Set `items[].files[].target` to `@ui/<filename>` to place it under the consumer's `components.json` → `aliases.ui` directory. List required npm packages in `items[].dependencies` and other registry items in `items[].registryDependencies`.
3. After changing an item, run `pnpm registry:build` to regenerate `apps/studio/public/r/`. Both `pnpm dev` and `pnpm build` generate the registry before starting.

To test from a separate shadcn project while Studio is running:

```sh
pnpm dlx shadcn@latest add http://localhost:3000/r/status-badge.json
```

Studio serves the generated catalog at `/r/registry.json` and item payloads at `/r/{name}.json`. The Studio build goes to `apps/studio/dist`. Building Studio does not publish the registry.
