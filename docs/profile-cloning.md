# Adapt a reference into a profile

**The profile specification documents design intent. The profile configuration implements it. The design system guarantees its correct propagation.**

## Establish the reference

1. Choose representative tasks and locate equivalent component and block previews. Record the source in a draft [roadmap entry](roadmap.md#design-system-profiles) and follow the [specification guide](profile-spec.md). Keep the archive local.
2. Trace computed styles to winning declarations, inherited values, ancestor overrides and pseudo-elements. Distinguish layout bounds from shadows, outlines and visual insets. Measure the same role in both schemes and at relevant display densities when available.
3. Record measurements independently of the implementation. For repeated items, measure heights and offsets from the first top with `getBoundingClientRect()`. Compare the first and last items in one group to detect accumulated error. Document conflicts, adaptations and gaps.
4. Before editing existing styles, follow the [Impact workflow](impact.md). For an entirely new profile, capture the available baseline and record that the new ID had no earlier rendering.

## Create the profile package

Write a complete profile at `packages/ui/src/system/profiles/<id>.json` and its reference `spec.md` at `packages/ui/src/styles/profiles/<id>/`. Choose a unique lowercase ID beginning with a letter and containing only letters, digits and hyphens. Reserve `neutral` for the default. The file name and profile ID must agree. The translator generates the selector.

```json
{ "id": "studio", "name": "Studio", "tokens": { "standard": { "--ui-control": "30px" } } }
```

If needed, add `fonts` as an array of stylesheet names without the `.css` extension from `packages/ui/src/styles/fonts/`. Consumers can also supply their own fonts.

Start with [the neutral roles](../packages/ui/src/system/profiles/neutral.json). Implement both schemes, then density, typography, spacing, states and elevation. Use the [JSON configuration fields](design-systems.md#configuration-fields) for component refinements. Extend the shared recipes when a setting is missing. Keep component and block code independent of profile IDs.

Run `pnpm check:profiles --profile studio` and `pnpm registry:build` from the workspace root. Discovery reads profile metadata and the registry build assembles the stylesheet imports and `amenus-core` files. Check the picker, System map, Impact and generated registry payload. Keep generated lists out of hand-written configuration.

## Verify a match

With an archive, add `reference.json` beside the profile only when corresponding rows are present in the saved file. Each entry gives a docs route, selectors for the source and catalog, and a count. For example, adjust these selectors and the count to fit the actual markup.

```json
{
  "rows": [
    {
      "path": "/components/table",
      "source": "main tbody tr",
      "catalog": "[aria-label='Live component stage'] tbody tr",
      "count": 3
    }
  ]
}
```

Run `pnpm compare:profile <id> --source <file>` with a local file. The [comparison tool](../apps/studio/compare-profile.mjs) disables scripts in the source, blocks HTTP requests from it and compares heights and relative top offsets at 2×. Set `"controlMetrics": true` on a row to compare both inline insets, font size and weight as well. A match covers only the selected rows. For references without mappings, use manual measurements. Record any unavailable evidence.

## Check propagation and appearance

Run `pnpm check:profiles --profile studio` and `pnpm verify <item> --affected --profile studio` for the profile under review. Substitute its ID for `studio`. Browser checks need Chrome or `CHROME_PATH` pointing to a compatible executable. Verify a standalone component and a nested use at small and regular sizes, including the state that changes layout. Inspect both schemes, 1× and 2× edges, narrow and wide layouts, portaled menus, keyboard focus and touch targets. Switch profiles with an edited form open to check state retention.

Complete the [before-and-after review](impact.md#compare-a-change) and record any deviations in the individual spec. Keep the roadmap entry unchecked until approval and release verification.
