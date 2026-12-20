# Typed recipe cutover

All 63 styled component modules use typed recipes. Direction is behavior-only.
The old handwritten component stylesheet and separate foundation styling source
are retired. Existing profile JSON, runtime cloning, and component, variant,
and state overrides remain supported.

The flow is **profile values → typed recipe bindings → generated CSS →
component hooks**. For example, menu item anatomy, row geometry and state
styles are authored in `menu-item.ts`. The enclosing menu surface sets its
contextual values and reuses those row declarations where their scoped cascade
matters. A React row marks its slot and state; it does not paint itself.

## Where to edit

1. A checked-in profile JSON controls design values and supported per-component
   overrides. The existing validator and runtime profile cloning remain in use.
2. The typed family recipe owns selectors, slots, public variants, and the
   binding from a CSS property to a value or role. Shared control geometry,
   intent paint, and field chrome live in named groups in `shared.ts`.
3. Components render stable hooks for their anatomy and interaction state.
   Shared profile tokens are bound in the recipe, not in TSX or through profile-backed
   Tailwind classes in the component. A direct reference is allowed only for a token
   that component owns (Sidebar’s `--ui-sidebar-width` is the current example).
   Runtime values such as slide position, chart series colors, or a caller-supplied
   size may use local custom properties. `pnpm check:architecture` checks direct reads
   and profile-backed utilities in component source.
4. The recipe index generates the shared stylesheet. The profile translator
   resolves profile values and invokes recipe-owned refinements within the
   existing profile scope. The build, Studio and registry use the same output.
   Caller-supplied classes and application layout utilities still work.

The old authored `recipes.css` is removed. The former foundation import is
an export-map compatibility alias to the recipe hook module; it is not a
second stylesheet or authoring location.

## Component metadata

Studio generates its component metadata from TSX at build time (props, defaults,
slots and dependencies). Recipes are the source for styling declarations.
The profile schema is defined in TypeScript and emits a JSON Schema for profile
documents. Its component sections configure overrides; they are not standalone
component manifests or a generated registry of token ownership.

The registry’s shadcn manifest currently publishes Amenus Core and Status Badge.
Included recipe CSS does not make every Studio component a published registry item.
