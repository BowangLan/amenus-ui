# Category 02: Color System, Surface Elevation, Borders & Contrast

> This is the original review. See the [maintenance guide](README.md) for current behavior, verification steps and open gaps. Source line numbers below refer to the pre-change code.

> **Review status:** Dual-reviewed independently by **Gemini 4 Neon (Medium)** and **GPT-6.3 Astra (Medium)** against `/root/dev/amenus-ui`.
>
> **Disposition:** 15 original points → **4 CUT**, **2 MERGED**, **9 KEPT/MODIFIED**, **4 NEW gaps ADDED** (13 actionable items total).

---

## P0 — Critical / Blocking

### 1. Guarantee contrast across semantic intent ramps & tokenize `--on-intent` _(was #6 + merged #10)_

- **Where:** `packages/ui/src/styles/recipes.css:308-347`, `packages/ui/src/styles/neutral.json:22-27`, `packages/ui/src/styles/profiles/{linear,framer,notion}/profile.json`, `packages/ui/src/system/profiles/{neutral,linear}.json`, `packages/ui/src/components/{toast,status-badge,item}.tsx`
- **Problem:**
  - `recipes.css:313-317` (and v2 `system/profiles/*.json`) mix `--intent` with hardcoded `#000` (`85%` / `72%`) and apply fixed `12%` / `20%` / `38%` alphas in both schemes.
  - `recipes.css:333-347` hardcodes `--on-intent: white` (success/danger) and `#171000` (warning), causing **real WCAG contrast failures**: Framer `--success-solid: #0b8` with white is **2.48:1**, Neutral `--success-solid: #16a34a` with white is **3.30:1**, Notion `--danger-solid: #e56458` with white is **3.33:1**, and Framer `--danger-solid: #f24a58` with white is **3.56:1**.
  - `ToastIcon` (`toast.tsx:140-154`) only colors `error`, leaving `success`/`warning` monochrome. `StatusBadge` (`status-badge.tsx:10-12`) hardcodes `/12` opacity instead of shared intent tints.
- **Actionable spec:**
  - Resolve `onSolid`, `hover`, `pressed`, `tint`, `highlight`, and `border` per intent, profile, and scheme (matching `system/types.ts:221-229`). **Important correction:** do _not_ blindly lighten in dark mode—dark-mode white-on-green would worsen contrast; calibrate each fill/foreground pair together.
  - Fix Framer success (`2.48:1`) and Neutral/Notion solid contrast immediately; preserve nested-intent isolation (`recipes.css:308-318`).
  - Unify `ToastIcon` and `ItemButton` (`item.tsx:237-244`) onto semantic intent tokens, and have `StatusBadge` consume shared intent colors while preserving its published registry API (`docs/roadmap.md:19`).
  - **Defer `info` intent** until multiple components (not just a toast icon) require a 6th distinct palette across foundation variants, JSON schema, translator, and docs.

### 2. Test rendered semantic contrast across interaction states _(ADDED — Astra)_

- **Where:** `scripts/profile-contract.mjs:333-351`, `packages/ui/src/styles/neutral.json:18-19`, `packages/ui/src/styles/profiles/framer/profile.json:73`
- **Problem:** `profile-contract.mjs` checks 7 root pairs and never tests semantic solids, tinted statuses, muted-on-muted (`neutral.json:18-19` is **4.40:1**, used by `StatusBadge`), placeholders (`framer/profile.json:73` `#999` on white is **2.85:1** before field tint), or hover/pressed combinations.
- **Actionable spec:** Extend the existing browser canvas compositing harness to rendered semantic pairs and interactive states (solid, soft, outline, muted, placeholder, hover, pressed), reporting regression floors, WCAG/APCA targets, and documented profile exceptions separately (e.g., `framer/spec.md:28`).

### 3. Eliminate residual component `dark:` overrides & inline `oklch(from ...)` hacks _(was #12 + merged #15)_

- **Where:** `scripts/check-architecture.mjs:192-216`, `packages/ui/src/components/{bubble,field,combobox,input-otp,input-group,code-block,questionnaire,avatar,calendar}.tsx`
- **Problem:** 9 component files contain hardcoded `dark:` utilities that bypass profiles and break local `.light`-inside-`.dark` subtrees (because `core.css:13` `@custom-variant dark` matches any `.dark` ancestor): `bubble.tsx:30-36` (whose `oklch(from var(--primary) 0.93 calc(c*0.4) h)` also breaks on achromatic `c = 0` primaries), `field.tsx:101`, `combobox.tsx:223`, `input-otp.tsx:35,58`, `input-group.tsx:28,116,129`, `code-block.tsx:16-17`, `questionnaire.tsx:108,111`, `avatar.tsx:17`, and `calendar.tsx:180`.
- **Actionable spec:**
  - Move Bubble's tint formulas, invalid halos across OTP/chips/fields, and redundant dark resets into `light-dark()` tokens/recipes; retain justified non-color effects (`avatar.tsx:17` `mix-blend-*`) until replaced cleanly.
  - Move `AvatarFallback`'s 3 indexed colors (`avatar.tsx:45-46`, currently `bg-chart-{1,4,2}/20`) behind avatar-specific roles (decoupled from data-viz charts), normalize negative indices (`((i % n) + n) % n`), and ensure contrast at 9px small initials (`linear/spec.md:82`).
  - Ratchet `check-architecture.mjs:210-216` from `Advisory` to failing using class-aware extraction (so TS object keys like `chart.tsx:7` `dark:` aren't false-flagged).

---

## P1 — High Impact

### 4. Fix popup combobox search ignoring `--ui-field` & clarify field-fill policy _(was #4)_

- **Where:** `packages/ui/src/styles/recipes.css:489`, `docs/roadmap.md:18`, `packages/ui/src/styles/profiles/linear/spec.md:84-86`, `packages/ui/src/styles/profiles/framer/profile.json:70`
- **Problem:** `--ui-field` is **already** an independent public token (and `framer/profile.json:70` overrides it to `var(--secondary)`, making `docs/roadmap.md:18`'s "every profile" claim stale). However, `recipes.css:489` hardcodes `color-mix(in oklab, var(--input) 30%, transparent)` on `[data-slot="combobox-content"] > [data-slot="input-group"]`, bypassing `--ui-field`.
- **Actionable spec:**
  - Replace `recipes.css:489` with `background-color: var(--ui-field)` (retaining `--ui-combobox-search-border`) and test Framer, Linear, and Neutral across inline search, popup search, grouped inputs, and picker buttons.
  - Update `docs/roadmap.md:18` and explicitly decide whether profiles like Vercel/Geist should use opaque field fills (`#fff`/`#0a0a0a`) instead of the 30% `--input` adaptation. Drop speculative field hover/focus fill tokens until required by a profile.

### 5. Fix compound disabled double-dimming & split disabled styling by surface type _(was #7)_

- **Where:** `packages/ui/src/components/input-group.tsx:28,111-116`, `input.tsx:16`, `button.tsx:12,79`, `tabs.tsx:58`, `packages/ui/src/lib/foundation.ts:52,88`, `packages/ui/src/styles/profiles/linear/profile.json:399`, `packages/ui/src/styles/recipes.css:764`
- **Problem:**
  - **Double-dimming bug:** `InputGroup:28` applies `opacity-50` when it contains a disabled control, AND `Input:16` applies a _second_ `opacity-50` → **25% effective opacity**! `Input`, `PickerButton`, and `InputGroup` also stack `disabled:bg-input/50` on top of `opacity-50`, and Linear menu items combine `disabledColor` with `opacity-50`.
  - A naive global `--ui-disabled-bg/fg/border` would break chromeless controls (`.ui-ghost`, `.ui-link`) and checked boolean states (`Checkbox`/`Switch`).
- **Actionable spec:**
  - Establish one disabled-presentation owner per compound control (remove nested dimming in `InputGroup` and double-dimming on Linear menu items).
  - Split disabled treatment by surface class: explicit `--ui-disabled-bg`/`--ui-disabled-fg`/`--ui-disabled-border` + `box-shadow: none` for filled/bordered controls; `--ui-disabled-fg` only for chromeless controls; preserve checked/selected/invalid visual distinctions and documented dimming exceptions (`framer/spec.md:28`).

### 6. Unify focus policy & preserve distinct focus on invalid fields _(was #8 + ADDED Astra C)_

- **Where:** `packages/ui/src/styles/recipes.css:139-145,178,429,433-435,466-485,506-511,742`, `packages/ui/src/components/{button,accordion,scroll-area,toast}.tsx`
- **Problem:**
  - `scroll-area.tsx:14` applies both `focus-visible:ring-1` and `focus-visible:outline-1`; `recipes.css:470` mixes `--ring` at `50%` on `.ui-field-group` unlike standalone `.ui-entry`/`.ui-picker` (line 435); sidebar buttons (`recipes.css:742`) and `InlineButton` (`button.tsx:57`) hardcode literal `2px` widths.
  - **Invalid-plus-focused bug (`recipes.css:506-511`):** Because `.ui-entry`/`.ui-picker` set `outline: none` (line 429) and the later `[aria-invalid="true"]` rule replaces both `border-color` and `box-shadow` with the resting destructive state, an already-invalid field loses its visible keyboard focus transition!
- **Actionable spec:**
  - Keep intentionally distinct focus models (keyboard outline ring for actions/navigation/scrollbars vs field border/ring vs `.ui-toolbar` inset focus vs menu highlight), eliminate the 50% group-ring discrepancy and literal widths, and define/test an explicit **invalid + focused** combined state preserving the destructive border while signaling keyboard focus.

### 7. Prevent inherited `:root` neutral aliases from leaking into sparse scoped profiles _(ADDED — Astra)_

- **Where:** `scripts/profile-compiler.mts:128-145`, `packages/ui/src/styles/base.generated.css:89-92,99,109,151`, `packages/ui/src/styles/profiles/{cursor,framer}/profile.generated.css`
- **Problem:** `base.generated.css` declares aliases like `--ui-action: var(--primary)`, `--ui-field` (from `--input`), `--ui-field-focus: var(--ring)`, and `--ui-menu-surface: var(--popover)` on `:root`. In CSS, custom property references resolve where they are declared—so a sparse descendant profile (`cursor`, `framer`) that overrides `--primary` or `--popover` without redeclaring those aliases inherits neutral's already-resolved color when mounted below `:root`!
- **Actionable spec:** Rebind dependent aliases at profile scope (or resolve them in consuming recipes) and add root-vs-descendant propagation tests for sparse profiles across action fills, field focus, and popup surfaces.

### 8. Register semantic status tokens in `@theme inline` & decouple overlay borders from `--input` _(ADDED — Neon)_

- **Where:** `packages/ui/src/styles/core.css:15-80`, `packages/ui/src/lib/foundation.ts:99`, `packages/ui/src/components/{tooltip,toast,navigation-menu,status-badge,item,toggle,avatar}.tsx`
- **Problem:**
  1. `core.css` only registers `--color-destructive` in `@theme inline`, forcing components to use brittle arbitrary syntax (`bg-(color:--success)/12`, `text-(--warning)`, `bg-(--success-solid)`).
  2. `overlayVariants` (`foundation.ts:99`), `TooltipContent`, `NavigationMenu`, and `Toast` all use `ring-input`/`border-input`, coupling modal/popover/tooltip frames to form-input border contrast.
- **Actionable spec:** Register `--color-success`, `--color-warning`, and `--color-*-solid` in `@theme inline`, and introduce `--ui-overlay-border` (defaulting to `var(--input)` or `var(--border)` per profile) for `overlayVariants`, `Tooltip`, `Toast`, and `NavigationMenu`.

---

## P2 — Polish & Scoped Evaluations

### 9. Audit remaining structural strokes for density propagation (`1x` / `2x`) _(was #2)_

- **Where:** `packages/ui/src/styles/neutral.json:151,167-168`, `packages/ui/src/styles/profiles/linear/profile.json:53,188-189,278-293`, `packages/ui/src/styles/recipes.css:293,351,427,594,672`, `packages/ui/src/components/{dialog,kbd,toast}.tsx`
- **Problem:** Linear already propagates `--thin-pixel` (`1px` → `0.5px` at 2×) across content frames, controls, cards, pickers, menus, and badges, but dialog footers, separators, composer frames, and `Kbd`/`Toast` still hardcode `1px`.
- **Actionable spec:** Do **not** collapse every stroke into one global `--ui-border-width` (Vercel Geist intentionally stays `1px` at 2×, and dividers vs focus rings vs painted strokes have distinct semantics). Reuse `--ui-content-border-width` / `--ui-popup-ring` on remaining structural dividers/frames and pair any `0.5px` profile strokes with calibrated `retina`/`retinaDark` colors.

### 10. Fix `CodeBlock` diff & local-scheme syntax colors; defer full Shiki syntax taxonomy _(was #11)_

- **Where:** `packages/ui/src/components/code-block.tsx:16-17,177-179`, `packages/ui/src/lib/highlighter.tsx:38,82-84,97-98`
- **Problem:** `added` diff lines share `bg-muted` with generic highlights (while `removed` uses destructive tint), and `highlighter.tsx:98` uses `dark:text-(--shiki-dark)` instead of local `color-scheme`.
- **Actionable spec:**
  - **Now:** Give `added` diff lines a subtle `--success` tint + marker (keeping `+`/`−` symbols and checking syntax contrast over both diff backgrounds), and switch `highlighter.tsx:98` to `color: light-dark(var(--shiki-light), var(--shiki-dark))`.
  - **Later:** Migrate to `createCssVariablesTheme` only once profile-specific syntax palette references exist.

### 11. Scoped evaluation: minimal surface/ink/border roles vs private `defs` _(was #1 & #9 — Reviewer Split)_

- **Where:** `packages/ui/src/styles/neutral.json`, `packages/ui/src/styles/profiles/{linear,notion,luma}/profile.json`, `docs/json-profile-architecture.md:89`
- **Reviewer split:**
  - **Neon (`MODIFY P1`):** Reject a parallel `surface-0..3` numeric scale, but add 2 semantic surfaces (`--surface-recessed` for dialog/card footers & table headers replacing `bg-muted/50`, `--surface-raised` for elevated cards) + 3 tokens (`--subtle-foreground`, `--border-subtle`, `--border-strong`). Leave `calendar.tsx:180`'s `opacity-70` alone (it must adapt over selected `bg-primary`).
  - **Astra (`CUT`):** Amenus intentionally uses private profile `defs` (`linear`'s dark raised cards `L=12.945` vs menus `L=12.72` aren't a monotonic elevation ramp) and specialized roles (`--icon`, `--placeholder`, `--ui-content-border`); generic faint text risks contrast regressions.
- **Actionable spec:** Do **not** add a numeric surface ramp or indiscriminate faint-text token. Only promote a new public token (starting with `--ui-surface-recessed` for `bg-muted/50` footers/headers and `--border-strong` where Notion/Luma/Neutral field-hover converge) when multiple profiles share an identical semantic consumer.

---

## Filtered Out (Cut by Review Consensus / Technical Evidence)

- **CUT — Display-P3 wide-gamut axis _(was #14)_:** Unanimous CUT. Amenus's browser floor (Safari 17.5+, Chrome 123+, Firefox 128+) natively supports `oklch()`, `lch()`, and `color(display-p3 ...)` with automatic gamut mapping (`linear/profile.json:67` already emits `lch(80% 90 85)`). Adding a 3rd adaptive axis doubles the compiler/resolver matrix from 4 to 8 quadrants for zero benefit.
- **CUT — Universal dark-mode specular top-edge highlights _(was #3)_:** Cards and overlays already have rings/borders (`recipes.css:84`, `foundation.ts:99`), and profiles already encode inset highlights inside shadow tokens (`cult/profile.json:44-46`, `chatgpt/profile.json:63`; v2 already has `ButtonConfig.solidShadow`). A universal 8–12% white top edge would distort Linear's measured dark surfaces.
- **CUT — Global `backdrop-filter` tokens across all overlays _(was #5)_:** `.ui-menu` already covers menus, selects, and comboboxes; Linear explicitly sets `--ui-menu-filter: none`; blur behind opaque surfaces is a no-op; and `backdrop-filter` on transforming `Toast` stacks triggers Safari/Chrome compositor flicker. Add narrower scrim/overlay blur tokens only when a measured translucent profile requires them.
- **CUT — Blanket color-space normalization across profiles _(was #13)_:** Fact-check showed `recipes.css` is already 100% `in oklab`, and Linear's `#1c1c1d`/`#252627` are slightly cool (not achromatic). Forcing measured hex profiles into synthetic LCH ramps reduces fidelity. Only normalize newly authored shared `color-mix()` derivations (`bubble.tsx:26,28`) to `in oklab`.
