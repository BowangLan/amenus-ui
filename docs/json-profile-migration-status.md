# Installed JSON profiles: migration status

Neutral and Linear are peers of seven independently validated JSON profiles in
`packages/ui/src/system/profiles/`. The JSON documents contain their own values;
they do not load the legacy Neutral file or any other profile. Values shared
with Neutral were made explicit at migration time. Profile reference evidence
remains with the original specs linked in the [roadmap](roadmap.md).

The JSON preview now includes typed recipes for Button states and size
metrics, fields and focus halos, picker/menu details, Toggle/Tab treatment,
Switch geometry and disabled/motion paint, Badge, Tooltip, Composer,
Message, Sidebar, Questionnaire, tables, and compact/pressed surfaces.
These declarations are validated and consumed by the same CSS translator
in the runtime provider and optional static JSON build. The JSON inventory
does not need the legacy profile inputs. No profile-specific selector or
untyped CSS value is stored in profile data.

The port includes ChatGPT ordinary submenu dimensions/offset and Linear
control/navigation hairlines. Remaining release gates are the complete
browser interaction matrix and visual comparison across the nine profiles
and their relevant compositions.
A typed field, a round-trip match, or an isolated assertion does not sign
off the whole recipe. Keep reference specs and the legacy baseline until
the differences are diagnosed and verified. Legacy remains the default.

## Parity is the default

For built-in profiles, preserve the existing visual treatment wherever it is
compatible with component behavior and accessibility. Missing expressiveness
in the JSON schema is migration work, not a reason to discard a treatment.
Model typed component defaults, variant overrides and state overrides in the
profile. Resolve the component default, then the variant, then the matching
state (including variant-specific states). Specify and test precedence when
states overlap. Keep arbitrary selectors, behavior, focus visibility, motion
accessibility and interaction semantics out of profile data.

For Button, the initial cases implemented in typed JSON are Cult Soft's resting and hover
shadows and Ghost hover; ChatGPT Outline's inset stroke, hover and pressed
paints; and Framer Solid Accent's accent shadow and fill clipping. Verify
Button and Button Group in both schemes, including hover, pressed,
focus-visible and disabled combinations. Port these without profile-name
branches; do not mark the visual review done based on role-count tests.

Owner review is only required for a concrete visual or behavior conflict that
cannot be resolved while preserving the legacy treatment. The mobile Neutral
Button and Team access avatar differences need diagnosis first; they are not
proposed redesigns.

## Custom profile contract (decided)

Every active named profile must be a complete, schema-valid JSON profile.
An app can create one on the fly by cloning Neutral, giving it a new ID,
applying edits, and validating the resulting document before activation.
Use `cloneProfile(neutral, { id: "acme", name: "Acme" }, overrides)` from
`@amenus/ui/system`, then pass the result to `<DesignSystem profile={profile}>`.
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
