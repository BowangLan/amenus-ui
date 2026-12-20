# Installed JSON profiles: migration status

All installed profiles, including Neutral, Linear and YouTube, are independently validated JSON documents in
`packages/ui/src/system/profiles/`. The JSON documents contain their own values;
they do not load the legacy Neutral file or any other profile. Values shared
with Neutral were made explicit at migration time. Profile reference evidence
remains with the original specs linked in the [roadmap](roadmap.md).

Profile JSON provides style values and overrides for Button states and size
metrics, fields and focus halos, picker/menu details, Toggle/Tab treatment,
Switch geometry and disabled/motion paint, Badge, Tooltip, Composer,
Message, Sidebar, Questionnaire, tables, and compact/pressed surfaces.
Typed TypeScript recipes bind those values to component slots, variants and states. The declarations are validated and consumed by the same CSS translator
in the runtime provider and static JSON build. The legacy compiler and
profile inputs are no longer part of the build. No profile-specific selector or
untyped CSS value is stored in profile data.

The port includes ChatGPT ordinary submenu dimensions/offset and Linear
control/navigation hairlines. The cutover requires migrating legacy component, variant, and state overrides and verifying they work. Screenshot differences are diagnostic evidence, not a pixel-parity requirement.
Reference specs and the pinned legacy baseline remain available to diagnose
differences. Intentional output differences are not new selectors or
implicit profile fallbacks.

## Preserve the authored overrides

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

Owner review is only required for a concrete behavior or accessibility conflict. Do not block cutover on cosmetic pixel differences when the underlying legacy component overrides have been ported.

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

Coverage rejects unknown or incomplete profiles at the activation boundary,
accepts a valid on-the-fly Neutral clone, and proves CSS overrides still
work on top of that valid profile. See [profile authoring](profile-spec.md)
for a migration example.

## Build and review

The [typed recipe migration](typed-recipe-cutover.md) covers all 63 styled component modules. Direction is behavioral and needs no recipe.

The default uses the JSON translator for both Studio and registry
generation. `/json-parity` compares prebuilt CSS and runtime provider output.
Existing CSS imports and opt-in font sheets stay unchanged. The [pinned pre-cutover source](https://github.com/BowangLan/amenus-ui/tree/b4883b94657dba6f3e01c20340b5d44f8a5bb433) retains the legacy compiler, profiles and comparison tooling for historical review. They are no longer build inputs.

Profile switching and source lookup use JSON values. The Playground still
exports live CSS experiments, not changes to the profile document. Carry
decisions back into the JSON before treating an experiment as a profile change.

The pinned comparison evidence remains available as the 64-component and 16-block review continues. Neutral geometry checks and spot comparisons are not proof of
every profile’s interactive parity.

The Neutral review covered the Button, Button Group and Input previews plus Build monitor and Team access at 375px and 1440px in light and dark. Sixteen of twenty resting captures matched the legacy baseline. The remaining differences were in the mobile Button matrix and Team access avatar rendering. These are review observations, not sign-off on every state. The scoped parity fixture additionally exercises 1×/2× and nested or portaled content.
