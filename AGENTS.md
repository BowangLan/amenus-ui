# Amenus UI

## Component roadmap

- Read [the component roadmap](docs/roadmap.md) before starting component, preview, or registry work.
- Keep `docs/roadmap.md` current in the same change whenever a component or recipe is imported, adapted, renamed, removed, approved for release, or published. Add an entry for new work and record its upstream source when applicable.
- Keep drafts unchecked and record their progress on the existing entry. Mark an entry **Ready to publish** only after the user is satisfied and the roadmap's verification steps pass. Mark it **Published** when it has actually been released and add the public link.
- Verify the roadmap status against the shared source, docs preview, and `registry.json` → `items[].name` before finishing work that affects an entry.

## Profile documentation

- Read the [profile specification](docs/profile-spec.md) and the relevant [individual spec](docs/roadmap.md#design-system-profiles) before changing a profile. Keep its sources, measurements, exceptions and review criteria in its own `spec.md`. Follow the [cloning workflow](docs/profile-cloning.md) for reference work.
- Run `pnpm check:profiles` after changing a profile package. Keep shared tests focused on propagation from configuration.

## Visual review for layers 1–3

- Before changing the base contract, theme aliases, profiles, shared recipes or foundation helpers, read [the impact workflow](docs/impact.md). Identify each changed property, selector or helper with `pnpm impact list <filter>`. Run `pnpm impact <item>` to trace consumers. Use `all` for broad changes, removals, renames or uncertain coverage.
- Capture a baseline before editing with `pnpm impact <item> --capture <before>`. For a profile-only edit, scope both runs with `--profile <id>`. Cover both schemes and include the neutral base for shared changes. Use the same width, scale and profile selection after editing with `--capture <after> --compare <before>`. Keep these local artifacts out of Git. If a change is already present, preserve the user's edits and state what baseline was available.
- Inspect the actual changed screenshots, including layer 4 component variants and composed blocks. Check spacing, alignment, optical centering, text wrapping, seams, clipping, color and elevation. Exercise relevant hidden states and narrow layouts separately. Run `pnpm test:systems` and `pnpm check:architecture`. A passing test or identical resting screenshot cannot establish visual quality.
- Report the impact links, what changed intentionally, unexpected effects, and any unreviewed states. Fix shared problems at their source. Keep the source index and its tests current when introducing new dependency patterns.
