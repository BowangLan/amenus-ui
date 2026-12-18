# Installed JSON profiles: migration status

Neutral and Linear are peers of seven independently validated JSON profiles in
`packages/ui/src/system/profiles/`. The JSON documents contain their own values;
they do not load the legacy Neutral file or any other profile. Values shared
with Neutral were made explicit at migration time. Profile reference evidence
remains with the original specs linked in the [roadmap](roadmap.md).

This slice ports palettes, named fonts, control dimensions, spacing, corner roles, avatars, sidebar and toolbar presentation, and compatible component frames. It does not establish visual parity. In particular, the current
translator lacks dedicated fields for several original profile decisions:

| Profile | Legacy decisions still requiring a recipe or policy review                |
| ------- | ------------------------------------------------------------------------- |
| ChatGPT | Composer, message, sidebar, and per-size field typography                 |
| Cult    | Soft/ghost button treatments, tab selection, and sidebar active treatment |
| Cursor  | Composer, message, and sidebar treatments                                 |
| Framer  | Badge style, pressed button states, and switch geometry                   |
| Luma    | Badge, row, secondary press, and switch overrides                         |
| Notion  | Sidebar, questionnaire, message, and table recipes                        |
| Vercel  | Outer field halo and per-size control typography                          |

Where legacy behavior is not expressible, the JSON takes an explicit available
shape rather than silently applying a legacy override. Concrete examples:
Framer's unitless body leading resolves from its font size, ChatGPT's selection
tint uses the structured alpha expression, and Notion's legacy sRGB button
states and relative-alpha control hover are represented as concrete colors.

Keep the legacy comparison and reference files until those exceptions and the
resulting cross-profile behavior have been reviewed. Schema/translation tests
prove structure, not visual, browser, or registry parity.

## Parity is the default

For built-in profiles, preserve the existing visual treatment wherever it is
compatible with component behavior and accessibility. Missing expressiveness
in the JSON schema is migration work, not a reason to discard a treatment.
Model typed component defaults, variant overrides and state overrides in the
profile. Resolve the component default, then the variant, then the matching
state (including variant-specific states). Specify and test precedence when
states overlap. Keep arbitrary selectors, behavior, focus visibility, motion
accessibility and interaction semantics out of profile data.

For Button, the initial acceptance cases are Cult Soft's resting and hover
shadows and Ghost hover; ChatGPT Outline's inset stroke, hover and pressed
paints; and Framer Solid Accent's accent shadow and fill clipping. Verify
Button and Button Group in both schemes, including hover, pressed,
focus-visible and disabled combinations. Port these without profile-name
branches; do not mark them done based on the existing role-count tests.

Owner review is only required for a concrete visual or behavior conflict that
cannot be resolved while preserving the legacy treatment. The mobile Neutral
Button and Team access avatar differences need diagnosis first; they are not
proposed redesigns.

## Custom profile contract (decided)

Every active named profile must be a complete, schema-valid JSON profile.
An app can create one on the fly by cloning Neutral, giving it a new ID,
applying edits, and validating the resulting document before activation.
The clone is independent: it does not inherit at render time. With no
profile selected, the default Neutral profile still works as before.

An arbitrary `data-design-system` ID and a few CSS variables do not create
a profile. Do not route an unknown ID through implicit Neutral inheritance
or keep a CSS-only compatibility mode. Apps can still layer ordinary CSS
overrides on top of a real profile; the overrides do not change the profile
identity or recompute the JSON dependency graph.

Before cutover, replace the legacy unknown-ID success fixture with coverage
that rejects an unknown or incomplete profile at the activation boundary,
accepts a valid on-the-fly Neutral clone, and proves CSS overrides still
work on top of that valid profile. Include a migration example for anyone
using the old shortcut.

## Build and review

Run `AMENUS_PROFILE_ENGINE=json pnpm dev` to use the translator in the static CSS and registry builds. This is a review path, not the default or a published registry. Run `pnpm dev` for the legacy-to-JSON comparison at `/json-parity`. In JSON mode, the same page compares static CSS to the runtime provider. The existing CSS import paths and opt-in font sheets stay unchanged.

Profile switching and source lookup use JSON values on this path. The Playground still exports live CSS experiments, not edits to the profile document. Carry decisions back into the JSON before treating an experiment as a profile change.

Before cutover, resolve the remaining component recipe gaps and verify the 64 component and 16 block composition matrix. Neutral geometry checks and spot comparisons are not a substitute for reviewing every profile and its interaction states. Do not remove the legacy engine or comparison until that review is complete.

The Neutral review covered the Button, Button Group and Input previews plus Build monitor and Team access at 375px and 1440px in light and dark. Sixteen of twenty resting captures matched the legacy baseline. The remaining differences were in the mobile Button matrix and Team access avatar rendering. These are review observations, not sign-off on every state. The scoped parity fixture additionally exercises 1×/2× and nested or portaled content.
