# Typed recipe cutover

Make the recipe the only place that binds a library component's visual
properties to design tokens. Keep the profile JSON contract and runtime
cloning. Do not add a parallel styling system or a recreation-only fallback.

## Completion criteria

- Every styled component slot has an owner in a typed recipe; multiple
  components can share the same recipe when they share the same visual contract.
- Components own behavior and emit stable hooks. Component, variant, and state
  overrides remain expressible in validated profile JSON.
- One compiler emits the CSS used by build-time generation and runtime profiles.
  Retire equivalent rules, helpers, and direct token styling at each cutover.
- Nested profiles, portals, registry output, and Studio source tracing keep
  working. Build, architecture, profile, and behavior checks pass.
- Compare the neutral preview catalog before and after, and sample override-heavy
  profiles and drop-down states. Report any intentional visual differences.

## First implementation slice

Status Badge is the smallest registry consumer: its neutral/success/warning
paint, dot anatomy, and table-cell density must all resolve through its recipe.
Using a registry component here lets us test the CSS packaging contract before
the behavior-heavy menu and picker families move.

## Where to edit

1. A checked-in profile JSON controls design values and supported per-component
   overrides. The existing validator and runtime profile cloning remain in use.
2. The typed family recipe owns selectors, slots, public variants, and the
   binding from a CSS property to a value or role. Shared control geometry,
   intent paint, and field chrome live in named groups in `shared.ts`.
3. Components render stable hooks for their anatomy and interaction state.
   Values like slide position, a chart's series color, and a sidebar's width
   are runtime data, not profile styling decisions.
4. The recipe index generates the shared stylesheet. The profile translator
   resolves profile values and invokes recipe-owned refinements within the
   existing profile scope. The build, Studio and registry use the same output.
   Caller-supplied classes and application layout utilities still work.

The old authored `recipes.css` is removed. The former foundation import is
an export-map compatibility alias to the recipe hook module; it is not a
second stylesheet or authoring location.
