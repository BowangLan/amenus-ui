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
