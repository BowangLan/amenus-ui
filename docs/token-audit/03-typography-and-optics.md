# Category 03: Typography, Reading Rhythm, Font Engineering & Optical Polish

> This is the original review. See the [maintenance guide](README.md) for current behavior, verification steps and open gaps. Source line numbers below refer to the pre-change code.

> **Review status:** Dual-reviewed independently by **Gemini 4 Neon (Medium)** and **GPT-6.3 Astra (Medium)** against `/root/dev/amenus-ui` (including binary inspection of installed Fontsource WOFF2 OpenType tables and `@hugeicons/react`).
>
> **Disposition:** 11 original points → **3 CUT**, **1 MERGED**, **7 KEPT/MODIFIED**, **2 NEW gaps ADDED** (8 actionable items total).

---

## P0 / P1 — High Impact

### 1. Fix broken Hugeicons `stroke-width` propagation before introducing `--ui-icon-stroke` _(was #4)_

- **Where:** `packages/ui/src/lib/icons.ts:84-97`, `scripts/profile-recipes/{surfaces.mts:308,378, actions.mts:254, details.mts:191}`, `packages/ui/src/components/{checkbox.tsx:21, card.tsx:197, questionnaire.tsx:142}`
- **Critical bug uncovered by both reviewers:** Every glyph in `@hugeicons/core-free-icons` hardcodes `strokeWidth: "1.5"` directly on each child `<path>` element, and `HugeiconsIcon` preserves it unless an explicit numeric `strokeWidth` prop is passed (note `icons.ts:94` casts `Number(strokeWidth)`, so passing a CSS var prop produces `NaN`). Because presentation attributes on `<path>` override CSS `stroke-width` inherited from `<svg>`, **all 4 existing profile-recipe `stroke-width` rules and both `[&>svg]:stroke-[...]` component utilities are currently silent no-ops!** (Only `checkbox.tsx:21` works because it passes `strokeWidth={3}` directly.)
- **Actionable spec:**
  - Add a styling hook (`data-ui-icon=""`) on rendered SVGs in `icons.ts:84-97` (preserving explicit call-site `strokeWidth` overrides, e.g. by omitting `data-ui-icon` or setting an inline custom property).
  - Target child geometry primitives in `core.css` `@layer base`:
    ```css
    svg[data-ui-icon] :where(path, circle, rect, line, polyline, polygon) {
      stroke-width: var(--ui-icon-stroke);
    }
    ```
  - Update the 4 existing profile recipes (`surfaces.mts:308,378`, `actions.mts:254`, `details.mts:191`) to set `--ui-icon-stroke` instead of `stroke-width`, and consolidate the 3 inconsistent sidebar stroke config keys (`strokeWeight`, `strokeWidth`, `iconStrokeWidth`).
  - Add computed `stroke-width` assertions on rendered **`<path>`** elements (especially Linear menu check `2.25` and sidebar icons). Do not derive icon stroke numerically from font weight or use `vector-effect: non-scaling-stroke`.

### 2. Introduce a restrained semantic type scale with paired Tailwind v4 tracking _(was #6 + merged #2)_

- **Where:** `packages/ui/src/styles/core.css:49-56`, `packages/ui/src/styles/neutral.json:54-62`, `packages/ui/src/components/{card,label,empty,sidebar,dialog,alert-dialog,sheet,drawer,questionnaire,kbd}.tsx`, `packages/ui/src/system/{types,schema,translate}.ts`
- **Problem:** Only 4 custom Tailwind `@theme inline` text aliases exist (`--text-xs`, `--text-sm`, `--text-control`, `--text-chat`) with zero tracking companions. Components therefore repeat `text-[length:calc(var(--ui-text)+0.125rem)]` with conflicting ad-hoc tracking (`tracking-[-0.015em]`, `tracking-[-0.1px]`, `tracking-tight`).
- **Actionable spec:**
  - Add **3–4 disciplined UI roles** using Tailwind v4's native `--text-<role>--line-height` and `--text-<role>--letter-spacing` companions (so size, leading, and tracking ship atomically — no separate tracking ramp):
    1. **Compact title** (`--ui-text`, semibold) → `DialogTitle`, `AlertDialogTitle`, `SheetTitle`, `DrawerTitle`, `EmptyTitle` (keep compact weight-led hierarchy rather than inflating modal titles).
    2. **Section title** (`calc(var(--ui-text) + 0.125rem)`, tightened tracking `-0.015em`) → `CardTitle` (default), `Label[variant="heading"]`, `SidebarTitle`.
    3. **Metric / KPI** (`1.25rem`, tight tracking, `tabular-nums`) → `CardMetric` and comparable data figures.
    4. _(Optional)_ **Micro / shortcut** (`11px`/`14px`, `+0.01em`) → `Kbd`, `QuestionnaireChoiceShortcut`.
  - Keep neutral body/control tracking at `normal` (avoid global negative body tracking that hurts shortcuts, numerals, and fallback fonts); maintain parity with `system/types.ts` and `utils.ts` `extendTailwindMerge`.

### 3. Replace hardcoded literal font metrics in shared recipes with existing profile tokens _(ADDED — Both Neon & Astra)_

- **Where:** `packages/ui/src/styles/recipes.css:247,613,628`
- **Problem:**
  - `recipes.css:628`: `.ui-tooltip` hardcodes `font: 500 12px/16px var(--ui-sans)`, bypassing `--ui-medium`, `--ui-text-xs`, and `--ui-text-xs-leading` (ignoring Framer's `450` weight and `11px/14px` `--ui-text-xs`).
  - `recipes.css:613`: `.ui-badge` hardcodes `font-size: 12px` instead of `var(--ui-text-xs)`.
  - `recipes.css:247`: `.ui-control-xs` hardcodes `--ui-control-text: 0.75rem` instead of `var(--ui-text-xs)`.
- **Actionable spec:** Wire all three to `var(--ui-text-xs)`, `var(--ui-text-xs-leading)`, and `var(--ui-medium)` (preserving explicit `$tooltip.font` recipe overrides in `actions.mts:279-283`).

### 4. Close `tabular-nums` gaps across standalone `Input` and numeric data grids _(was #9 + ADDED Astra A)_

- **Where:** `packages/ui/src/components/{input.tsx:8-19, input-group.tsx:111-117, calendar.tsx:90,180, chart.tsx:63, pagination.tsx:42-59}`
- **Fact-check corrections:** `slider.tsx` renders no text (false positive); `kbd.tsx` displays key names, not numeric columns; and **neither installed Inter nor Geist Latin WOFF2 ships a `zero` (slashed zero) OpenType feature**. Meanwhile, standalone `Input` lacks the `tabular-nums` rule that `InputGroupInput` (`input-group.tsx:116`) already has, and neither covers `type="number"`.
- **Actionable spec:**
  - Move `[&:is([type=number],[inputmode=decimal],[inputmode=numeric])]:tabular-nums` to the shared input surface (`input.tsx` + `input-group.tsx`).
  - Add `tabular-nums` to `Calendar` (`CalendarDayButton`, `week_number`) and `ChartContainer` axis ticks (`[&_.recharts-cartesian-axis-tick_text]:tabular-nums`).
  - Drop universal `slashed-zero` styling.

### 5. Measure & add metric-adjusted fallback `@font-face` declarations inside optional font packages _(was #10)_

- **Where:** `packages/ui/src/styles/fonts/inter.css`, `packages/ui/src/styles/fonts/geist.css`
- **Fact-check correction:** Drop the "variable-weight fallback collapse" concern — CSS Fonts Level 4 §5.2 already maps `450 / 500 / 550 → 400 / 500 / 600` monotonically on static fallbacks, and SF Pro / Segoe UI Variable interpolate natively.
- **Actionable spec:** Measure actual CLS (line wraps, button widths, baseline shift) on delayed/blocked font loads for Linear and Cult; if material, ship metric-matched `@font-face` fallbacks (`size-adjust`, `ascent-override`, `descent-override`, `line-gap-override`) inside optional `fonts/inter.css` and `fonts/geist.css` so neutral consumers stay unaffected.

---

## P2 — Polish

### 6. Consolidate `::selection` styling (and align synthetic OTP caret) _(was #5)_

- **Where:** `packages/ui/src/styles/core.css`, `packages/ui/src/styles/neutral.json`, `packages/ui/src/components/{questionnaire.tsx:186, native-select.tsx:26, input-otp.tsx:66}`
- **Fact-check correction:** Selection styling isn't completely absent (`questionnaire.tsx:186` and `native-select.tsx:26` already set `selection:bg-primary selection:text-primary-foreground`), and native browser carets already follow `currentColor` rather than hardcoded black/white.
- **Actionable spec:** Add a base `::selection` rule using a translucent `--ui-selection-bg` with **`--ui-selection-fg: inherit`** (so selecting inside `CodeBlock` preserves syntax highlighting; profiles with opaque selection fills like Geist cyan can override `--ui-selection-fg`), avoid conflating text selection with `--selected` row highlights, preserve forced-colors behavior, and keep native `caret-color: auto` unless a profile reference demands a tinted caret (if tokenized, wire `input-otp.tsx:66` to match).

### 7. Gate OpenType `--ui-font-features` on actual shipped font capabilities _(was #1)_

- **Where:** `packages/ui/src/styles/core.css:86-90`, `packages/ui/src/styles/fonts/{inter,geist}.css`, installed `@fontsource-variable/{inter,geist,geist-mono}` WOFF2 files
- **Critical fact-check from WOFF2 OpenType table inspection:**
  - `font-optical-sizing: auto` is already the CSS default (and Geist has no `opsz` axis; Inter's `opsz` starts at 14) → **drop `--ui-font-optical-sizing`**.
  - Installed `@fontsource-variable/inter/standard` Latin WOFF2 only contains `calt`, `tnum`, `pnum` — **`cv01` and `ss03` are NOT in the shipped subset**.
  - Installed `@fontsource-variable/geist` Latin WOFF2 only contains `liga`, `tnum`, `pnum` — **`ss01` and `calt` are NOT in the shipped subset** (and `liga`/`calt` are on by default anyway).
- **Actionable spec:** Only add `--ui-font-features` if bundling full-feature Inter/Geist font files (or letting apps supply their own) with a reference-verified glyph difference. **Strict invariant:** `--ui-font-features` must never include numeric tags (`"tnum"`, `"pnum"`, `"zero"`), which would override Tailwind's `font-variant-numeric` utilities (`tabular-nums`).

### 8. Complete `text-balance` / `text-pretty` consistency & standardize link underline optics _(was #11 + ADDED Neon)_

- **Where:** `packages/ui/src/components/{dialog,alert-dialog,sheet,drawer,popover,toast,alert,empty,accordion}.tsx`, `packages/ui/src/styles/recipes.css:396`
- **Fact-check correction:** `Empty` (`empty.tsx:13,90`), `AlertDialog` (`alert-dialog.tsx:120`), `Questionnaire` (`questionnaire.tsx:64,79`), `Accordion` (`accordion.tsx:64`), and `Field` (`field.tsx:128`) already use `text-balance`/`text-pretty`. Meanwhile `AlertTitle`, `AlertDialogTitle`, `DrawerTitle`, `DialogTitle`, `SheetTitle`, `PopoverTitle` lack `text-balance`, and `DrawerDescription` (`drawer.tsx:193`) uses `text-balance` instead of `text-pretty`.
- **Actionable spec:** Apply `text-balance` to short multiline title slots and `text-pretty` to short descriptions (leave dynamic user-generated/toast copy on normal wrapping until tested with long unbroken strings). Also standardize inconsistent link underline offsets (`4px` in `recipes.css:396`/`empty.tsx:77` vs `underline-offset-3` in `alert.tsx`/`dialog.tsx`/`accordion.tsx`) and subtle `decoration-current/40 hover:decoration-current`.

---

## Filtered Out (Cut by Review Consensus / Technical Evidence)

- **CUT — Replace `leading-normal` (`1.5`) control invariant _(was #3)_:** Unanimous CUT. Directly contradicts `docs/design-systems.md:76`, `docs/roadmap.md:18`, `scripts/profile-compiler.mts:138-139`, `scripts/profile-compiler.test.mjs:59`, and `linear/spec.md:17,43` (`20px - 2px = 18px = 12px × 1.5` is intentional!). If unlayered `& *` in `recipes.css:12-49` ever blocks a caller utility override, move the rule into `@layer components` without adding a leading token.
- **CUT — Scheme/DPI-aware `-webkit-font-smoothing` _(was #7)_:** Unanimous CUT. macOS removed subpixel LCD smoothing in Mojave (2018); it is a no-op on Windows/Linux, causes jarring weight jumps across themes/displays, and both Linear and Vercel apply `antialiased` unconditionally.
- **CUT — Global optical monospace scaling (`0.92em` / `font-size-adjust`) _(was #8)_:** Installed Geist Sans and Geist Mono both declare an exact OS/2 x-height of **530 / 1000 em**; shrinking `.font-mono` globally breaks Geist Mono's 1:1 pairing, compounds on nesting, and shifts `1lh` alignment in `CodeBlock`. Only ever scope a measured adjustment to a dedicated inline-code slot if a specific font pair proves a mismatch.
