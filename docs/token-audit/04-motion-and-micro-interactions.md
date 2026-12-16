# Category 04: Motion, Easing, Transitions & Tactile Micro-Interactions

> This is the original review. See the [maintenance guide](README.md) for current behavior, verification steps and open gaps. Source line numbers below refer to the pre-change code.

> **Review status:** Dual-reviewed independently by **Gemini 4 Neon (Medium)** and **GPT-6.3 Astra (Medium)** against `/root/dev/amenus-ui` and installed `@base-ui/react@1.9.0`.
>
> **Disposition:** 11 original points → **1 CUT**, **1 MERGED**, **9 KEPT/MODIFIED**, **4 NEW gaps ADDED** (consolidated into 10 actionable items total).

---

## P0 — Critical / Blocking

### 1. Adopt Base UI `[data-starting-style]`/`[data-ending-style]` transitions & complete `prefers-reduced-motion` coverage _(was #3 + merged #11 + ADDED Neon C & Astra A)_

- **Where:** `packages/ui/src/styles/recipes.css:631-639`, `packages/ui/src/styles/core.css:99-110`, `packages/ui/src/system/translate.ts:567-578,687-692`, `packages/ui/src/components/{dialog.tsx:32, alert-dialog.tsx:25, tooltip.tsx:40, toast.tsx:45-72,157, sheet.tsx:29,54, drawer.tsx:71,85,111,142, accordion.tsx:59}`, `scripts/profile-recipes/surfaces.mts:114-125`
- **Problem:**
  - `Dialog`, `AlertDialog`, `Popover`, `Menu`, and `Tooltip` still rely on `tw-animate-css` keyframes (`dialog.tsx:32` and `alert-dialog.tsx:25` hardcode `duration-100`; `tooltip.tsx:40` has dead Radix `data-[state=delayed-open]` classes and no `--ui-overlay-duration`).
  - **Major reduced-motion gaps:** `Toast` (`toast.tsx:47,72,157`: 150% slide transforms + unconditional `animate-spin`), `Drawer` (`drawer.tsx:71,85,111,142`: 450ms transitions & nested scale), `Sheet` (`sheet.tsx:29,54`: 2.5rem travel + sluggish `ease-in-out`), `Accordion` (`accordion.tsx:59`), `DialogOverlay`/`AlertDialogOverlay`, `TooltipContent`, `NavigationMenu`, and painted picker `::after` (`surfaces.mts:114-125`) all run unguarded under `prefers-reduced-motion: reduce`.
  - **Fact-check corrections:** (a) Use Base UI's `[data-starting-style]` / `[data-ending-style]` attributes (not CSS `@starting-style`), which Base UI needs to keep popups mounted during exit; (b) `Toast`'s `rounded-xl`, `border-input`, and `shadow-popup` are **already** tokenized via `@theme inline` (`core.css:32,63,79`); (c) `ToastIcon` coloring belongs in Category 02.
- **Actionable spec:**
  - Migrate `.ui-dialog`, `.ui-popover`, `.ui-menu`, `.ui-tooltip`, `DialogOverlay`, and `AlertDialogOverlay` to interruptible `[data-starting-style]` / `[data-ending-style]` transitions (`opacity` + `scale` via individual CSS properties so Dialog centering `-translate-x-1/2 -translate-y-1/2` and `--transform-origin` stay intact; keep submenus excluded like `surfaces.mts:218-246`).
  - Strip dead `data-[state=delayed-open]:*` from `tooltip.tsx:40` and add `data-instant:transition-none`.
  - Under `@media (prefers-reduced-motion: reduce)`, zero out `--ui-feedback-duration`, `--ui-overlay-duration`, `--ui-row-hover-duration`, add `motion-reduce:transition-none` / `motion-safe:` across `Sheet`, `Drawer`, `Accordion`, `Toast`, `NavigationMenu`, and `.ui-picker::after`, and change `toast.tsx:157` to `motion-safe:animate-spin`.
  - **Critical Toast/Drawer constraint:** Never apply `transform: none` to reduced-motion toasts or drawers—stack positioning, snap points, and live swipe gestures depend on transforms; suppress entrance/exit slides and transitions instead.

### 2. Fix `Checkbox` `indeterminate` visual defect & add indicator transitions to `Checkbox` and `Radio` _(was #6)_

- **Where:** `packages/ui/src/components/checkbox.tsx:12,17-23`, `packages/ui/src/components/radio-group.tsx:20,25-30`
- **Critical bug uncovered by both reviewers:** Base UI `CheckboxRoot` supports `indeterminate` (`aria-checked="mixed"`, `data-indeterminate`), and `CheckboxIndicator` renders for **both** checked and indeterminate states—so `checkbox.tsx` currently renders a **checkmark** for a mixed selection on an **unfilled box** (because line 12 only fills on `data-checked:*`)! Additionally, `RadioPrimitive.Root` (`radio-group.tsx:20`) lacks `transition-colors duration-(--ui-feedback-duration)` unlike `checkbox.tsx:12`.
- **Actionable spec:**
  - **P0 correctness:** Add `data-indeterminate:border-primary data-indeterminate:bg-primary data-indeterminate:text-primary-foreground` on `CheckboxPrimitive.Root`, and render `<MinusIcon strokeWidth={3} />` when `state.indeterminate` via `CheckboxPrimitive.Indicator`'s `render` prop. Test `unchecked → mixed → checked → mixed`.
  - **P2 motion:** Remove `transition-none` on `checkbox.tsx:19`, add `transition-colors duration-(--ui-feedback-duration)` to `radio-group.tsx:20`, and apply `motion-safe:` `scale-75` + `opacity-0` transitions via Base UI `Indicator`'s `data-starting-style`/`data-ending-style` on the indicator container (preserving the radio dot's centering transform).
  - **Cut:** SVG `stroke-dashoffset` draw animation (brittle across icon sets) and standalone check-stroke-width token.

### 3. Add 2 semantic motion easing tokens (`--ui-ease-feedback`, `--ui-ease-overlay`) with contract & runtime parity _(was #1 + ADDED Astra B)_

- **Where:** `scripts/profile-contract.mjs:192,242-279`, `packages/ui/src/styles/neutral.json:96,143,170`, `packages/ui/src/styles/recipes.css:122,172,430,755,773`, `packages/ui/src/system/{types.ts:183-187, translate.ts:297,383-480,687-692}`
- **Fact-check corrections:** `chatgpt/profile.json:346-351` also defines custom curves (not only Linear), and `recipes.css:239` uses Tailwind's `transition-colors`. Also note `system/translate.ts` independently emits transitions and reduced-motion rules that already diverge from `core.css:99-110`.
- **Actionable spec:**
  - Add **two** semantic contract tokens: `--ui-ease-feedback` (color/surface transitions, e.g. `ease-out` / `cubic-bezier(0.16, 1, 0.3, 1)`) and `--ui-ease-overlay` (spatial transitions, e.g. `cubic-bezier(0.22, 1, 0.36, 1)`). **Drop `--ui-ease-spring`** (standard `cubic-bezier` cannot produce spring physics and overshoot contradicts Linear/Geist restraint).
  - Preserve Linear's separate scale/opacity menu curves and ChatGPT's switch curves.
  - Add a `"timing-function"` validator in `profile-contract.mjs` (`CSS.supports("transition-timing-function", value)`, rejecting comma-separated lists), mirror the tokens in `system/types.ts` + `system/translate.ts`, and add parity tests across both generated CSS and runtime `<DesignSystem>` paths.

---

## P1 — High Impact

### 4. Fix `TooltipProvider` warmup default & instant sibling transitions _(was #4)_

- **Where:** `packages/ui/src/components/tooltip.tsx:6,40`
- **Base UI 1.9.0 API correction:** In `TooltipProvider.js`, the instant sibling warmup window is **`timeout`** (default `400ms`), **not** `closeDelay` (which delays closing on pointer-leave and must stay `0` so tooltips don't linger). When warmed up, Base UI sets `data-instant="delay"` on `Tooltip.Popup`.
- **Actionable spec:**
  - Change `TooltipProvider` default in `tooltip.tsx:6` from `delay = 0` to `delay = 350` (or `400`), keeping `closeDelay = 0` and Base UI's `timeout = 400` default.
  - Pair with `data-instant:transition-none` on `TooltipPrimitive.Popup` (`tooltip.tsx:40`) so gliding across adjacent toolbar buttons snaps instantly while preserving immediate keyboard focus display.
  - **Cut** CSS-tokenizing tooltip delay (forcing `getComputedStyle` in React hurts SSR hydration; keep it as a React prop).

### 5. Migrate `Switch` thumb to GPU `translate` (RTL-safe) & sync profile recipes _(was #5)_

- **Where:** `packages/ui/src/styles/recipes.css:746-779`, `scripts/profile-recipes/actions.mts:308-325`, `scripts/profile-recipes/details.mts:216-223`, `packages/ui/src/styles/profiles/chatgpt/profile.json:344-351`
- **Critical missed dependency:** `actions.mts:323` emits `transition: inset-inline-start $switch.thumbTransition` for `chatgpt/profile.json:351` (`19px` track, `3px` inset). Changing `recipes.css` alone breaks ChatGPT's switch transition.
- **Actionable spec:**
  - Anchor the thumb at `inset-inline-start: var(--_switch-inset)` and animate travel via individual CSS `translate`:
    ```css
    --_switch-width: 32px;
    --_switch-travel: calc(var(--_switch-width) - var(--_switch-track));
    /* checked: */
    translate: var(--_switch-travel) 0;
    /* rtl checked: */
    translate: calc(-1 * var(--_switch-travel)) 0;
    ```
    (Never use percentage translation—it resolves against thumb width, producing wrong travel.)
  - Update `actions.mts:323` to `transition: translate $switch.thumbTransition`. Defer promoting switch width/height to public contract tokens until multiple profiles require them.
  - **Cut `:active` thumb stretch:** Animating `width` re-introduces layout thrash on the exact element moved to `translate`, collides with track edges on the `14px` `sm` thumb, and is an iOS idiom rather than Linear/Geist.

### 6. Coordinate `Sidebar` collapse timing & fix group-label collapse negative-margin bug _(was #8)_

- **Where:** `packages/ui/src/components/sidebar.tsx:213,225,282,396,420,468`
- **Critical bugs found:**
  - `sidebar.tsx:396` sets label height to `h-(--ui-sidebar-row)` but collapses it with `group-data-[collapsible=icon]:-mt-(--ui-control)` — these tokens differ across profiles (`cult`: 36px vs 28px; `cursor`: 28px vs 32px; `notion`: 28px vs 30px)!
  - Lines 213, 225, 282, 396, and 420 lack `motion-reduce:transition-none`, line 282 uses `transition-all` with no explicit duration, and lines 213/225/396 use `ease-linear` while line 468 uses Tailwind's default timing.
  - **Duration warning:** Do **not** wire sidebar collapse to `--ui-overlay-duration` (`100ms` in Neutral/Linear)—that's far too abrupt for a `244px` layout reflow.
- **Actionable spec:**
  - Fix line 396's collapse margin to use `-mt-(--ui-sidebar-row)`.
  - Coordinate gap, container, rail, label, and menu-button transitions on a shared ~`180–200ms` duration + restrained easing (`ease-(--ui-ease-overlay)` or `ease-in-out`), narrow line 282's `transition-all`, and add `motion-reduce:transition-none` everywhere.
  - **Skip** promoting `--ui-sidebar-icon-width`/`--ui-sidebar-mobile-width` to `profile-contract.mjs` (0 of 7 profiles override them; CSS vars are already overridable via `style`).

### 7. Fix broken `Accordion` & `NavigationMenu` Base UI / Radix animation wiring _(ADDED — Neon A & B)_

- **Where:** `packages/ui/src/components/accordion.tsx:42-49,57-66`, `packages/ui/src/components/navigation-menu.tsx:70,82,106,111,140`
- **Bugs uncovered:**
  1. `accordion.tsx:57-66`: `AccordionPrimitive.Panel` uses unguarded `animate-accordion-down`/`up` keyframes, while the inner `<div>` has dead `data-starting-style:h-0 data-ending-style:h-0` (Base UI places those attributes on `Panel`, not its child, and neither has `transition-[height]`). Also `AccordionTrigger` hides/shows two chevrons instead of rotating one.
  2. `navigation-menu.tsx:111`: **invalid Tailwind v4 utility `data-[ending-style]:easing-[ease]`** (silently ignored; should be `ease-[...]`). Line 82 mixes Base UI `data-starting-style` with dead Radix `data-[motion=from-end]` and `animate-in`/`animate-out`; line 140 uses dead Radix `data-[state=visible]`/`data-[state=hidden]`; zero `motion-reduce:` guards on lines 70/82/106/111.
- **Actionable spec:** Move `h-(--accordion-panel-height) data-starting-style:h-0 data-ending-style:h-0 motion-safe:transition-[height]` onto `AccordionPrimitive.Panel` + rotate a single `<ChevronDownIcon>`; strip dead Radix classes and fix `easing-[ease]` in `navigation-menu.tsx` with `motion-reduce:transition-none`.

### 8. Wire Base UI `<Tabs.Indicator>` for sliding tab indicators _(was #9)_

- **Where:** `packages/ui/src/components/tabs.tsx:19,40,58-61`, `packages/ui/src/styles/recipes.css:408-421`, `scripts/profile-recipes/{actions.mts:180-185,379-384, surfaces.mts:366-371}`
- **Fact-check & coordination:** `@base-ui/react@1.9.0` `Tabs.Indicator` exposes `--active-tab-left`/`top`/`width`/`height` (note: animating `width`/`height` still incurs layout work, not strictly GPU-only). For `default` tabs, `.ui-tab[data-active]` currently paints its own background/shadow/border across `recipes.css`, `actions.mts`, and `surfaces.mts` — adding a sliding pill indicator without migrating those rules causes double-painting, and forcing a recessed rail as the default would break existing profiles.
- **Actionable spec:**
  - Start by wiring `<TabsPrimitive.Indicator />` on the `line` variant (`TabsPrimitive.List` gets `relative z-0`, remove static `after:*` on `TabsTrigger`, animate `translate` + `width`/`height` with `motion-reduce:transition-none`; test variable widths, vertical orientation, RTL, and resize).
  - Introduce a recessed segmented pill track (`--ui-tab-track`, `--ui-tab-indicator`) as an explicit opt-in variant or coordinated recipe migration (migrating `.ui-tab[data-active]` frames onto `[data-slot="tabs-indicator"]`), not by silently overwriting existing default tabs.

### 9. Fix missing `scale` transition for opt-in `button.pressedScale` & optional asymmetric hover _(was #2)_

- **Where:** `packages/ui/src/styles/recipes.css:172-175`, `scripts/profile-recipes/{actions.mts:372-377, surfaces.mts:101-141, details.mts:106-114}`, `packages/ui/src/styles/profiles/{cult,linear,luma,notion}/profile.json`
- **Fact-check corrections:** `button.pressedScale` already exists (`actions.mts:372-377`, used by `cult: 0.99`), and `details.mts:106-114` already overrides `:active` duration to `0ms` for Luma/Notion—but `recipes.css:172-175` omits `scale` from its `transition` list, so `cult`'s press scale snaps abruptly. Meanwhile, Linear does **not** scale buttons on press and explicitly requires `0ms` row highlights (`linear/spec.md:22`).
- **Actionable spec:**
  - Add `scale` (individual property, not `transform`) to `.ui-button`'s transition list, keeping neutral `--ui-press-scale: 1` (opt-in per profile) and excluding joined controls (`.ui-button-group > .ui-button`, `[data-slot="toggle-group"][data-spacing="0"] > *`).
  - **Do not** blindly transition `box-shadow` on every button/field (it delays focus rings and seam updates); scope shadow transitions only where hover shadows exist (e.g. `cult`'s soft button).
  - Keep asymmetric hover-in (`0ms`) / hover-out as an opt-in recipe capability gated inside `@media (hover: hover)` via an internal `--_duration` override (matching `surfaces.mts:101-110`).

---

## P2 — Polish

### 10. Add per-thumb `Slider` drag scale using Base UI thumb state callback _(was #7)_

- **Where:** `packages/ui/src/components/slider.tsx:32,43`
- **Fact-check corrections:** `slider.tsx` already consumes `--ui-slider-track`, `--ui-slider-range`, `--ui-control-thumb`, and `shadow-control`, and 0 of 7 profiles override slider geometry. **Critical Base UI trap:** `data-dragging` is shared across the slider root, so styling `data-dragging:scale-110` enlarges _both_ thumbs on a range slider!
- **Actionable spec:**
  - Use Base UI's `SliderPrimitive.Thumb` `className={(state) => ...}` callback checking `state.dragging && state.activeThumbIndex === index` to apply `motion-safe:scale-110` only to the actively dragged thumb (never transition thumb position or range width during drag!).
  - Keep `cursor-grab`/`active:cursor-grabbing` optional and defer `--ui-slider-track-size`/`--ui-slider-thumb-size` contract tokens until a profile actually needs non-default geometry.

---

## Filtered Out (Cut by Review Consensus / Technical Evidence)

- **CUT — Directional `Skeleton` shimmer + 3 contract tokens _(was #10)_:** `skeleton.tsx:12` already uses theme-aware `bg-muted` and `motion-safe:animate-pulse`. A directional sweep adds stronger spatial motion, repaint/sync risk across neighboring rows, and looks disproportionate on the 24px `variant="value"` placeholder, with zero Linear/Vercel reference demand for 3 new public contract tokens. (If dark-mode pulse contrast ever feels high, simply narrow its opacity range; if shimmer is ever opted into later, use a GPU `::after` `translateX` derived via `color-mix`, never `background-position`.)
