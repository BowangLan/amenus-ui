# Profile specification

**The profile specification documents design intent. The profile configuration implements it. The design system guarantees its correct propagation.**

Write one `spec.md` per profile, beside its implementation in `packages/ui/src/styles/profiles/<id>/`. Use the [roadmap](roadmap.md#design-system-profiles) to find an existing spec. Use the [cloning workflow](profile-cloning.md) to gather evidence and implement a new one.

## Authoring for the JSON preview

Keep each profile’s source evidence and review criteria in its existing `spec.md`. When using the opt-in JSON engine, edit `packages/ui/src/system/profiles/<id>.json`. It supplies complete decisions without an inherited Neutral profile. Use same-document references such as `{control.heights.default}`, structured expressions, and explicit light/dark or 1×/2× values instead of CSS strings. Group navigation and avatar styling with their component decisions; keep keyboard and composition behavior in the components and their shared tests. The [migration status](json-profile-migration-status.md) tracks the legacy rules still under review.

For a runtime custom theme, fork a known complete profile rather than setting
a made-up `data-design-system` value:

```tsx
import { cloneProfile, DesignSystem } from "@amenus/ui/system"
import neutral from "@amenus/ui/system/profiles/neutral.json"

const acme = cloneProfile(
  neutral,
  { id: "acme", name: "Acme" },
  {
    color: { primary: "#3855d6" },
  },
)
// Render: <DesignSystem profile={acme}>...</DesignSystem>
```

The clone is schema-validated and independent of Neutral. The application
may override emitted CSS variables on top of it; changes to linked JSON
values should use a JSON edit so the translator recomputes references.

## What belongs where in the legacy build

| Question                                       | Source of truth                                                                                                                                                                                         |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| What should this profile look like, and why?   | Its `spec.md` records decisions and review criteria that a person can verify independently.                                                                                                             |
| What can the picker load?                      | The standalone JSON supplies the ID, display name and optional font entries.                                                                                                                            |
| How does that design render?                   | The [JSON configuration](design-systems.md#configuration-fields) supplies its own tokens and component settings, with [Neutral](../packages/ui/src/system/profiles/neutral.json) as a complete example. |
| Which source elements can we compare directly? | Optional `reference.json` maps a local reference to equivalent previews.                                                                                                                                |
| Does a role reach all its consumers?           | Shared tests follow configuration through [the three parts](design-systems.md#where-decisions-live). Use [Impact](impact.md) to review the result in context.                                           |

Keep product names, source selectors, target measurements and exceptions local to the profile. Shared docs can link to the specs. Shared tests should derive expected values from the active configuration or check a relationship that holds for every profile. For example, a test can verify that a row’s top-to-top distance equals its configured height plus its gap. Only the individual spec or an independent reference can establish whether that distance matches the intended design.

## What validation covers

Run `pnpm check:profiles` for the neutral contract and installed profiles, or `pnpm check:profiles --profile <id>` to focus on one. The validator checks metadata, stylesheet scope, a nonempty specification and the resolved [contract](../scripts/profile-contract.mjs) in both schemes at 1× and 2×. It checks value types, scale order and selected color pairs. A passing result still requires visual review of rendered controls and text.

Use `pnpm verify <item> --affected --profile <id>` to check the profile in context. The default `pnpm test:systems` suite exercises the neutral catalog and blocks. Use `pnpm compare:profile <id> --source <file>` for an independent [archive comparison](profile-cloning.md#verify-a-match) where mappings exist. Neither command interprets the prose in the specification.

Use `pnpm check:profiles --profile <id> --contrast` for the composited sRGB pairs, ratio floors and signed APCA Lc values. The contrast report includes rendered intent recipes at rest, on hover and on press. A 4.5:1 target applies to normal text. Lower regression floors for secondary text, tints, placeholders and some brand colors preserve reference choices. Record exceptions and review small text in each profile’s own spec. Lc is advisory and depends on type size, weight and polarity.

## Write an individual spec

Start with the design goal and the surfaces that best express it. Use the following sections as a checklist. Group related decisions around the tasks a reviewer can perform.

1. **Sources and limits.** Identify the archive or public page, relevant element, scheme, viewport, scale, fonts and capture date where known. Describe missing runtime values, inaccessible states and known gaps. Exclude personal data and private paths.
2. **Evidence and rationale.** Separate rendered measurements, values recovered from stylesheets or application constants, and adaptations. Explain which example takes precedence when similar controls disagree. Label estimates and inherited defaults so future work can replace them with evidence.
3. **Visual language.** Describe surfaces and ink in each scheme, semantic colors, hierarchy of actions, type and reading rhythm, spacing, strokes, radii and elevation. Include the reason for aliases that must change together and roles that must stay independent.
4. **Geometry and states.** Record units, size order, box model, insets, icon and label alignment, row height and pitch, and behavior at different densities. Cover hover, press, release, keyboard focus, selection, disabled and invalid states where relevant. Include portals and responsive behavior.
5. **Exceptions and review.** For each exception name the specific context, the general rule it modifies, the reason and the expected result. Identify a component preview and a composed example where a regression would be visible. List unreviewed cases separately from confirmed matches.

For a measurable decision, write down the source observation, the policy it implies, the role that carries it and an observable check. For instance, if a row has a full-width hit area and an inset highlight, measure both rectangles. Check the highlight with the pointer and keyboard and verify that clicking the outer inset still activates the row.

## When a check fails

- If the spec disagrees with the reference, resolve the evidence and record the decision before changing the configuration.
- If the declared value disagrees with the spec, correct the profile and review its consumers.
- If the declared value is right but a consumer diverges, trace the alias, recipe, variant and winning selector. Fix the shared dependency and add a general regression check.
- If the design intentionally changes, revise the affected spec and implementation together. Keep rationale and historical measurements distinct from new targets. Follow the [release workflow](roadmap.md#from-upstream-to-release) for status changes.
