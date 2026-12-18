# Review downstream impact

Use **neutral** for everyday verification. Quick and affected checks run both light and dark at 1440px and 375px, at 1×. They accept component IDs, block IDs and items from `pnpm impact list <filter>`. Use the actual CSS name first for tokens such as `pnpm verify --ui-icon-sm --quick`.

## Everyday changes

```sh
# Before editing, keep a named baseline.
pnpm verify button --affected --capture buttons-before
# During iteration, review the component and a related block.
pnpm verify button --quick
# Before finishing, compare the same sample against the baseline.
pnpm verify button --affected --compare buttons-before
```

- **Quick** checks one component and one block when available. It checks control geometry and page overflow in component previews. The Button preview also exercises hover and press. Build monitor checks the neutral Rebuild button against its sizing roles.
- **Affected** runs architecture checks, targeted catalog assertions and a sample of up to three components and two blocks. The sample favors short dependency paths. For Button it includes Button Group, Input, Build monitor and Team access. Use `--block <id>` to prioritize a traced consumer. For a block ID the sample covers that block. For a profile edit use `--profile <id>` on both runs and check the [profile specification](profile-spec.md).
- **Full** is opt-in. `pnpm verify --full` runs architecture, profile and system checks, then captures every preview across all installed profiles and neutral in both schemes at 1440px. Use this for a release or an explicit all-profile review. Manual and release CI runs use this level. PR CI runs neutral checks and uploads a neutral comparison against the PR base. Download the artifact and open `after/index.html` with `before/` alongside it.

The report lists changed, added and removed PNGs for visual review. A pixel difference alone does not fail a check. Inspect the component and its compositions, especially states missing from the resting screenshots. For a wider neutral review use the complete impact workflow below. See [where decisions live](design-systems.md#where-decisions-live) to see what the profile, translator, and components own.

## Caching and reruns

Runs print the report path under the ignored `apps/studio/dist-impact/` directory. Keep named baselines for comparison. Match the same mode, item, profile, block and widths. Unnamed runs reuse matching screenshots and rerun assertions. Named captures refuse to overwrite existing directories. To resume an interruption, rerun the same named command with `--resume`. Use a new name if sources or settings changed. Use `--workers 1` for constrained machines. The default is two concurrent pages, with four as the maximum.

Production builds are cached under `apps/studio/dist-impact/.builds/` by source, configuration and dependency inputs. A changed build, browser version or capture configuration invalidates screenshot reuse. Use a fresh capture name after a system font change. Remove unused local capture and build directories when no longer needed.

Run `pnpm test:systems` for the complete neutral browser suite or pass suite names, for example `pnpm test:systems controls catalog`. Available suites are `interactions`, `profiles`, `controls`, `catalog`, `map`, `blocks`, `impact` and `overrides`. Use `--all-profiles` explicitly for cross-profile tests. Run `pnpm test:verification` for the planner, compiler, profile contracts and runtime tests, including nested portals in Chromium.

## Trace consumers

Use **Impact** on the homepage to trace a change in profile values or generated recipes to the components and blocks that use them. From **System map**, follow the impact links under **Source references**. For example, open [checkbox sizing](http://localhost:3000/impact/--ui-check) and compare the checkboxes in Launch checklist with the choices in Workspace setup. Switch to **Components** for standalone examples and other previews that compose the affected primitives. Open a title to inspect its source or use the component iteration controls.

Search for a property, recipe hook, foundation export or component ID. Selecting an item opens its own detail route and preserves your sidebar search and position. The URL records the item, profile, scheme and selected view. **Neutral base** exercises the fallback contract with no matching profile.

The fixed header shows **Derived from** and **Derived values**. Open **Values** to see the source declaration and follow chains in either direction. For example, in [control radius](http://localhost:3000/impact/--ui-control-radius?view=values), look for upstream tokens and downstream picker roles in the selected profile. Paths show one route to each match. A path ending in `preview` identifies a dependency of the example alone.

## Try a value

Use the header to preview a color, change a length or duration and its unit, adjust font weight, choose a cursor, or try a preset or CSS expression for a font, line height, filter, margin or shadow. The current valid override applies throughout Impact, including open menus. Switch views to compare the same edit in different examples. **Reset** restores the original styling. Changing items, profiles or schemes also clears the edit. Overrides stay out of source files, storage and shared URLs.

Inline theme aliases compile into their source property, so the editor identifies and changes that property for the preview. For a scoped role with several declarations the editor starts with one example and applies the override across scopes. The Values view lists the original declarations. A value absent in this profile can be inspected by switching profiles.

## Compare every traced consumer

From the workspace root, capture both schemes before editing. Scope both runs with `--profile <id>` for a profile-only change. For shared changes, omit the profile option to use neutral. Keep the item, width, scale and profile selection identical across runs. Replace the capture names on subsequent runs to preserve prior results.

```sh
profile=studio  # Replace with the ID of the profile being edited
pnpm impact list sidebar
pnpm impact --ui-sidebar-gap --profile "$profile"
pnpm impact --ui-sidebar-gap --profile "$profile" --capture rows-before
# Edit the profile, then run
pnpm impact --ui-sidebar-gap --profile "$profile" --capture rows-after --compare rows-before
```

Open the printed `index.html` under `apps/studio/dist-impact/rows-after/`. Review changes side by side. Turn on **Difference overlay** and **Actual pixels** to spot fine strokes or one-pixel shifts. Unchanged pixels appear black. The report compares PNG bytes and lists added or removed matches. A changed image is a prompt for review. Compare with the same browser and fonts. The command builds production CSS and uses Playwright offline with a fixed date and reduced motion. Set `CHROME_PATH` to override the local browser. No running server is required.

- Use `--profile all` only for an explicit cross-profile review. Both schemes run by default. Use `--scheme light` or `--scheme dark` for a focused pass. Try `--width 375` for wrapping and `--scale 2` for density-dependent borders.
- Try `pnpm impact .ui-solid`, `pnpm impact controlSizes` or `pnpm -s impact --primary --json`. Use `pnpm impact all` for global changes and when removing or renaming an item. Capture names are local and ignored by Git.
- Source matching is conservative. Selector combinations, cascade precedence and dynamic variants may produce extra matches or hide effects. New helper or selector patterns may need index support. For uncertain coverage, compare **All previews**. Check the gallery and the individual stages at real sizes, including narrow cards, long labels and adjacent controls.
- Resting captures miss interactions. Exercise keyboard focus, hover, press, selected and disabled states, open popups and validate forms as relevant. Check icon and baseline alignment, shared edges, touch targets, clipping, contrast and shadows. Compare reference measurements for the target profile.

## Report the review

For broad changes run `pnpm test:systems` and `pnpm check:architecture`. For a profile edit, also run `pnpm check:profiles --profile <id>` and compare the result with [its spec](roadmap.md#design-system-profiles). Check optical centering, text wrapping, seams and elevation in both the standalone variants and the composed blocks. Fix shared problems at their source and update the index and its tests for new dependency patterns.

Share the Impact URLs, capture names, profiles, schemes, viewport widths and scales. Describe intentional differences, unexpected effects and states left unreviewed. Keep local artifacts out of Git. If the edit predates the review, preserve it and report which baseline was available. An unchanged resting screenshot says nothing about an open popup or a focused control.
