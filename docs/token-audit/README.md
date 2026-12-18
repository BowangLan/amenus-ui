# Why the profile system works this way

This records the December 2026 decisions against the 52 numbered audit findings. The five linked reviews describe the **original** problems and proposals. Their line numbers and example values predate the changes. Use the sources and checks below for current behavior. Keep measurements and product-specific exceptions in the [individual profile specs](../roadmap.md#design-system-profiles).

One finding has a known implementation gap: the chart’s custom scheme selector still differs from the shared scheme rules (01.1). The runtime JSON migration is incremental (01.7). The checks below include manual review steps.

## 01. Profile boundaries and runtime

[Original findings](01-profile-engine-and-scoping.md) · [Compiler](https://github.com/BowangLan/amenus-ui/blob/b4883b94657dba6f3e01c20340b5d44f8a5bb433/scripts/profile-compiler.mts) · [Runtime provider](../../packages/ui/src/system/design-system.tsx) · [Translator](../../packages/ui/src/system/translate.ts)

1. **Scheme precedence.** A dark ancestor can surround a light panel and another dark panel. Stop scheme rules at the next explicit boundary and rebind dependent aliases there. Light remains the default so an OS preference cannot flip an app without opt-in. **Gap** — [ChartStyle](../../packages/ui/src/components/chart.tsx) still emits an ancestor `.dark` selector for per-series themes. Test a themed series in a light panel inside a dark page and under OS-driven dark mode before claiming parity.
2. **Portals.** A transformed or clipped parent can trap fixed overlays. Scoped providers mirror identity, scheme and direction on a body child. Keep `null` for a pending host and `undefined` for the document default to prevent a flash in the wrong theme. Explicit containers take priority.
3. **Stylesheet lifetime.** React can retain hoisted sheets when switching A → B → A. A local style follows the provider. Both entry points declare the same layer order so insertion order cannot reverse the intended cascade. The Firefox 146 minimum comes from `@scope`.
4. **Recipe isolation.** A descendant selector can style a nested provider even after its tokens change. Stop both compiled and runtime recipes at the next provider. Test both stylesheet orders.
5. **Dark utilities.** Tailwind’s `dark:` variant needs the same boundaries as the compilers. Otherwise a local light panel can have light colors and dark effects at once.
6. **Validation.** A well-formed reference can resolve to a length where a color is required. Check value categories in the [schema](../../packages/ui/src/system/schema.ts) and the translated CSS in Chromium across both schemes and densities.
7. **Two profile formats.** Compiled profiles can use neutral defaults. Runtime JSON requires complete groups so validation can catch missing choices. Adding overlay, choice and table roles does not retire the corresponding shared recipes. Compare both paths before removing one. Earlier version 1 drafts need the [migration steps](../json-profile-architecture.md#53-updating-an-earlier-version-1-draft).
8. **Contrast and forced colors.** Shadows can disappear in forced colors. Use system outlines to retain boundaries and keyboard focus. Contrast floors catch regressions. Lower exceptions and advisory APCA scores require [visual review](../profile-spec.md#what-validation-covers).
9. **Stacking.** Modal and popup portals share a layer so a later submenu can appear above its owning dialog. Toasts have a separate layer. Check Escape, inert siblings and focus return as well as paint order.
10. **Utility merging.** A custom text size can be mistaken for a color. [Architecture checks](../../scripts/check-architecture.mjs) derive size, radius and shadow cases from `@theme inline` and check both class orders. Keep the consumer’s merge configuration static for registry installs.
11. **Brand changes.** Runtime references resolve before CSS emission. Use `withTokens()` to recompute them. An override of one emitted property leaves already resolved dependents unchanged.

Run `pnpm test:verification` for [provider nesting](../../scripts/check-profiles.test.mjs), [runtime validation](../../packages/ui/src/system/__tests__/system.test.mjs) and [portal interactions](../../packages/ui/src/system/__tests__/portal.test.mjs). Run `pnpm check:architecture` after changing utility names.

## 02. Colors and surfaces

[Original findings](02-color-and-surfaces.md) · [Neutral roles](https://github.com/BowangLan/amenus-ui/blob/b4883b94657dba6f3e01c20340b5d44f8a5bb433/packages/ui/src/styles/neutral.json) · [Recipes](../../packages/ui/src/styles/recipes.css) · [Rendered contrast checks](../../scripts/profile-contract.mjs)

1. **Intent colors.** A bright solid may need dark text. Pair each fill with its own foreground, hover and press values. A tinted label needs its own ink because the surface behind it differs.
2. **Rendered contrast.** Alpha, local intent variables and state selectors change the final pair. Check composited ink and surface at rest, hover and press. A root swatch alone misses these failures.
3. **Local schemes.** Shared roles keep bubbles, alerts and statuses consistent across providers. The avatar’s image-edge blend still switches by scheme because that effect depends on the underlying image.
4. **Search fields.** A search box inside a combobox popup is still an editable field. Its fill follows `--ui-field` independently of the popup surface and search border.
5. **Disabled groups.** Applying opacity to both wrapper and input dims the text twice. Let the outer frame own the disabled surface, preserve invalid borders and keep selected controls identifiable.
6. **Invalid focus.** Keyboard users need to see both the error and the current target. Keep the destructive frame and add a separate focus outline. Verify by tabbing away and back.
7. **Sparse profiles.** CSS aliases can inherit values already computed on the parent. Define the neutral base on each provider so omitted roles resolve against local dependencies.
8. **Surface roles.** Status utilities expose semantic colors. The overlay edge has a distinct role so changing input borders need not change every popup. The default can still alias the input edge.
9. **Structural strokes.** Separators and shared seams track the content border width and color. Inspect joins at 1× and 2×. An interactive frame or focus outline has a different purpose.
10. **Code colors.** Diff lines communicate intent. Syntax colors come from the highlighter’s light and dark pair so a nested editor follows its own scheme. A separate syntax palette was deferred.
11. **New roles.** Keep a surface variation private until multiple profiles use it for the same purpose. A numerical elevation scale assumes an ordering that different menus and cards need not share.

Run `pnpm check:profiles --contrast` and `pnpm test:systems controls map`. Manually inspect shadow-framed controls in forced colors and compare disabled, checked and invalid examples in the same form.

## 03. Typography and icons

[Original findings](03-typography-and-optics.md) · [Theme and base rules](../../packages/ui/src/styles/core.css) · [Icon wrapper](../../packages/ui/src/lib/icons.ts) · [Optional fonts](../../packages/ui/src/styles/fonts)

1. **Icon stroke.** Hugeicons sets widths on individual shapes. Target those shapes only on marked icons so explicit `strokeWidth` and unrelated SVG artwork remain intact.
2. **Type scale.** Pair title, section, metric and micro sizes with line height and tracking. Changing only font size can move baselines or squeeze a label.
3. **Recipe metrics.** Reuse profile text and weight roles for repeated labels so profile changes reach compact controls and menu details together.
4. **Numbers.** Tabular figures keep values aligned as digits change. Apply them to numeric input modes, metrics, calendar values and chart ticks. Leave ordinary prose proportional.
5. **Font fallback.** The optional font stylesheets adjust local fallback metrics to limit reflow during loading. Recheck widths, baselines and wrapping with fonts blocked. The measured Latin samples cannot establish behavior for other scripts.
6. **Selection.** Shared selection tint preserves local text color, including syntax colors. The OTP caret uses current ink and stops blinking under reduced motion.
7. **OpenType.** The shipped subsets lack some proposed alternates. Require a verified glyph difference before adding a feature setting. Global numeric tags can override local number formatting.
8. **Wrapping and links.** Balance short titles and avoid isolated final words in descriptions. Check long dynamic strings separately. Keep underline offsets clear of descenders and hover decoration visible.

Run `pnpm check:architecture` and inspect Card, Input, Calendar and Code Block at narrow widths. Check icon paths at their rendered sizes, including one explicit stroke override.

## 04. Motion and interaction

[Original findings](04-motion-and-micro-interactions.md) · [Shared recipes](../../packages/ui/src/styles/recipes.css) · [Components](../../packages/ui/src/components) · [Interaction tests](../../apps/studio/tests/design-systems.mjs)

1. **Open and close.** Base UI supplies starting and ending states during mount and unmount. Target the element receiving them. Reduced motion must cover profile transition shorthands as well as shared duration variables.
2. **Choice indicators.** A mixed checkbox needs a minus so it cannot be mistaken for checked. Animate the mark independently of the frame to preserve the hit area.
3. **Easing.** Immediate control feedback and larger overlay movement need independent easing. Keep both roles in compiled and runtime profiles.
4. **Tooltip timing.** The 350ms default avoids opening on incidental pointer travel. Respect instant transitions between siblings and explicit provider delays.
5. **Switch travel.** Derive translation from the track geometry and reverse the sign in RTL. Animating a physical margin can shift layout and break when a profile changes size.
6. **Sidebar collapse.** Move the spacer, panel, rail and labels together. Cancel exactly one configured label row so a different row height cannot leave a gap.
7. **Accordion and navigation.** The accordion panel owns the measured height. Navigation uses Base UI activation direction. Selectors for another library’s states never fire.
8. **Tabs.** The line variant measures the active tab. Remeasure after direction commits because the offsets can change without a resize. Default tabs retain their own active frame to prevent double painting.
9. **Press feedback.** Include scale in the transition for profiles that opt into pressed scaling. Keep focus shadows immediate so keyboard focus and joined seams do not lag.
10. **Slider drag.** Scale only the active thumb while dragging. Enlarging every range thumb would obscure which value is changing.

Run `pnpm test:systems interactions controls`. Manually compare normal and reduced motion, including a submenu exit, sibling tooltip handoff, sidebar collapse and range drag.

## 05. Geometry and input

[Original findings](05-geometry-components-and-ergonomics.md) · [Component sources](../../packages/ui/src/components) · [Geometry checks](../../apps/studio/tests/catalog-geometry.mjs) · [Visual review workflow](../impact.md)

1. **Touch editing.** A narrow viewport can be a desktop split pane. Apply the editable text minimum only with a coarse pointer and no hover. Check read-only and disabled examples separately.
2. **Tab orientation.** Forward orientation to Base UI so arrow keys and accessibility semantics agree with visual layout. A preview-only key handler would hide the component bug.
3. **Slider values.** An omitted or scalar value needs one thumb. An array needs one per value. Count and name the keyboard targets because overlapping thumbs can look like one.
4. **Short viewports.** Cap dialog and sheet height with dynamic viewport units. Let the content scroll so actions remain reachable. Command reserves space for the search field above the scrolling results.
5. **Dividers.** Use the same structural roles on both sides of composed surfaces. Check joined buttons, dialog footers and table rows for missing or doubled seams.
6. **Hit areas.** Expand small standalone controls on coarse pointers. A clickable label already supplies a larger target, so additional overlap can steal clicks from the next row.
7. **Scroll containment.** Contain overscroll along the axis the element actually scrolls. A horizontal code sample should still allow vertical page movement.
8. **Optical alignment.** Anchor tab lines to the list edge, command content to menu padding and close controls to the logical end gutter. The 4px close-button correction accounts for space around the glyph.
9. **OTP and calendar.** Preserve shared slot seams while applying field colors. Logical start and end corners mirror calendar ranges in RTL. Check a range crossing a week boundary.
10. **Nested corners.** A uniformly inset highlight derives its inner radius concentrically from `max(2px, calc(outer - inset))`. Both compiled ([neutral.json](https://github.com/BowangLan/amenus-ui/blob/b4883b94657dba6f3e01c20340b5d44f8a5bb433/packages/ui/src/styles/neutral.json)) and runtime ([policies.ts](../../packages/ui/src/system/policies.ts)) paths now compute neutral's `4px` inner radius from `8px` outer and `4px` padding. Measured exceptions that intentionally depart from concentric geometry (such as Linear's `8px` action-menu highlight inside `12px` outer corners with a `6px` inset) opt into `components.actionMenu.corners: { mode: "independent", radius }` in runtime JSON (while compiled Linear continues to use its separate `actionMenu.itemRadius` recipe field).
11. **Button insets.** Explicit inline icon markers survive text nodes that CSS structural selectors ignore. A single inset per size avoids stacking two adjustments. Loading remains a separate [Button API task](../roadmap.md).
12. **Collision bounds.** Constrain popups to available width so a configured minimum cannot push content off screen. Sheets enter and leave from their own edge. Check long labels and opposite viewport edges.

Run `pnpm test:systems catalog blocks`. Check the compact and desktop previews, then exercise touch, RTL and short viewports separately. The catalog checks use actual picker gutters, subtract block add-ons from input space and distinguish labeled pagination links from icon-only controls.

## Keeping the evidence useful

Update this record when a decision changes. Keep the original finding numbers stable. Link the replacement behavior to its source and describe a failure a maintainer can reproduce. Update the [roadmap](../roadmap.md) for component progress and the relevant profile spec for measured values.

The [verification build](../../apps/studio/tests/verification-build.mjs) includes shared guide sources and component metadata because they affect rendered previews. If the Studio shell or example layout changes, check that assertions still target the intended example. A toolbar, a standalone preview and a grid of variants can contain identical controls with different geometry.
