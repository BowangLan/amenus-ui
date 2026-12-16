# Review downstream impact

Before changing a token, theme alias, profile, shared recipe or foundation helper, identify each affected property, selector or export with `pnpm impact list <filter>`. Run `pnpm impact <item>` for each one. Use `all` for broad changes, removals, renames or uncertain coverage. See [where decisions live](design-systems.md#where-decisions-live) for the four layers.

## Trace consumers

Use **Impact** on the homepage to start with a change in layers 1–3 and see where it can surface in layer 4 and in compositions. From **System map**, follow the impact links under **Source references**. For example, open [checkbox sizing](http://localhost:3000/impact/--ui-check) and compare the checkboxes in Launch checklist with the choices in Workspace setup. Switch to **Components** for standalone examples and other previews that compose the affected primitives. Open a title to inspect its source or use the component iteration controls.

Search for a property, recipe hook, foundation export or component ID. Selecting an item opens its own detail route and preserves your sidebar search and position. The URL records the item, profile, scheme and selected view. **Neutral base** exercises the fallback contract with no matching profile.

The fixed header shows **Derived from** and **Derived values**. Open **Values** to see the source declaration and follow chains in either direction. For example, in [control radius](http://localhost:3000/impact/--ui-control-radius?view=values), look for upstream tokens and downstream picker roles in the selected profile. Paths show one route to each match. A path ending in `preview` identifies a dependency of the example alone.

## Try a value

Use the header to preview a color, change a length or duration and its unit, adjust font weight, choose a cursor, or try a preset or CSS expression for a font, line height, filter, margin or shadow. The current valid override applies throughout Impact, including open menus. Switch views to compare the same edit in different examples. **Reset** restores the original styling. Changing items, profiles or schemes also clears the edit. Overrides stay out of source files, storage and shared URLs.

Inline theme aliases compile into their source property, so the editor identifies and changes that property for the preview. For a scoped role with several declarations the editor starts with one example and applies the override across scopes. The Values view lists the original declarations. A value absent in this profile can be inspected by switching profiles.

## Compare a change

From the workspace root, capture both schemes before editing. Scope both runs with `--profile <id>` for a profile-only change. For shared changes, include the neutral base and all installed profiles by omitting that option. Keep the item, width, scale and profile selection identical across runs. Replace the capture names on subsequent runs to preserve prior results.

```sh
profile=studio  # Replace with the ID of the profile being edited
pnpm impact list sidebar
pnpm impact --ui-sidebar-gap --profile "$profile"
pnpm impact --ui-sidebar-gap --profile "$profile" --capture rows-before
# Edit the profile, then run
pnpm impact --ui-sidebar-gap --profile "$profile" --capture rows-after --compare rows-before
```

Open the printed `index.html` under `apps/web/dist-impact/rows-after/`. Review changes side by side. Turn on **Difference overlay** and **Actual pixels** to spot fine strokes or one-pixel shifts. Unchanged pixels appear black. The report compares PNG bytes and lists added or removed matches. A changed image is a prompt for review. Compare with the same browser and fonts. The command builds production CSS and uses Playwright offline with a fixed date and reduced motion. Set `CHROME_PATH` to override the local browser. No running server is required.

- Omit `--profile` to review the neutral base and all profiles. Both schemes run by default. Use `--scheme light` or `--scheme dark` for a focused pass. Try `--width 375` for wrapping and `--scale 2` for density-dependent borders.
- Try `pnpm impact .ui-solid`, `pnpm impact controlSizes` or `pnpm -s impact --primary --json`. Use `pnpm impact all` for global changes and when removing or renaming an item. Capture names are local and ignored by Git.
- Source matching is conservative. Selector combinations, cascade precedence and dynamic variants may produce extra matches or hide effects. New helper or selector patterns may need index support. For uncertain coverage, compare **All previews**. Check the gallery and the individual stages at real sizes, including narrow cards, long labels and adjacent controls.
- Resting captures miss interactions. Exercise keyboard focus, hover, press, selected and disabled states, open popups and validate forms as relevant. Check icon and baseline alignment, shared edges, touch targets, clipping, contrast and shadows. Compare reference measurements and run `pnpm test:systems` alongside the visual review.

## Report the review

Run `pnpm test:systems` and `pnpm check:architecture`. For a profile edit, also run `pnpm check:profiles --profile <id>` and compare the result with [its spec](roadmap.md#design-system-profiles). Check optical centering, text wrapping, seams and elevation in both the standalone variants and the composed blocks. Fix shared problems at their source and update the index and its tests for new dependency patterns.

Share the Impact URLs, capture names, profiles, schemes, viewport widths and scales. Describe intentional differences, unexpected effects and states left unreviewed. Keep local artifacts out of Git. If the edit predates the review, preserve it and report which baseline was available. An unchanged resting screenshot says nothing about an open popup or a focused control.
