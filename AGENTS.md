# Amenus UI

## Component roadmap

- Read [the component roadmap](docs/roadmap.md) before starting component, preview, or registry work.
- Keep `docs/roadmap.md` current in the same change whenever a component or recipe is imported, adapted, renamed, removed, approved for release, or published. Add an entry for new work and record its upstream source when applicable.
- Keep drafts unchecked and record their progress on the existing entry. Mark an entry **Ready to publish** only after the user is satisfied and the roadmap's verification steps pass. Mark it **Published** when it has actually been released and add the public link.
- Verify the roadmap status against the shared source, docs preview, and `registry.json` → `items[].name` before finishing work that affects an entry.

## Profile documentation

- Read the [profile specification](docs/profile-spec.md) and the relevant [individual spec](docs/roadmap.md#design-system-profiles) before changing a profile. Keep its sources, measurements, exceptions and review criteria in its own `spec.md`. Follow the [cloning workflow](docs/profile-cloning.md) for reference work.
- Run `pnpm check:profiles --profile <id>` after changing a profile package. Keep shared tests focused on propagation from configuration.

## Visual verification

- Read [the impact workflow](docs/impact.md) before changing shared styles, profiles, foundation helpers, components or blocks. Use the neutral base for routine work. Select a named profile with `--profile <id>` only when it is the target. Keep unrelated work intact.
- Before editing, run `pnpm verify <item> --affected --capture <before>`. Use a component, block, CSS role, selector or foundation export as the item. During iteration use `pnpm verify <item> --quick`. Add `--block <id>` to focus on a specific composition. If the edit already exists, preserve it and report which baseline was available.
- Before finishing, run `pnpm verify <item> --affected --compare <before>` with matching options. It includes architecture checks and samples downstream consumers. Inspect the changed images and exercise relevant hidden states. Check spacing, alignment, optical centering, wrapping, seams, clipping, color and elevation. Report the scope, review links, intentional changes, surprises and unreviewed states.
- For broad changes, removals, renames or uncertain coverage use `pnpm impact all` with named before/after captures and run `pnpm test:systems` and `pnpm check:architecture` on neutral. Keep the source index and tests current for new dependency patterns. Reserve `pnpm verify --full` for explicit all-profile reviews and releases. Routine PR CI uses neutral.

## Agent skills

### Issue tracker

Track issues and specs in GitHub Issues for `BowangLan/amenus-ui`. See `docs/agents/issue-tracker.md`.

### Domain docs

Amenus UI uses a single-context layout with one glossary and shared architecture decision records. See `docs/agents/domain.md`.
