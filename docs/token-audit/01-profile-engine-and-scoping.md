# Category 01: Profile Engine, Scoping, Portals & Runtime Architecture

> This is the original review. See the [maintenance guide](README.md) for current behavior, verification steps and open gaps. Source line numbers below refer to the pre-change code.

> **Review status:** Dual-reviewed independently by **Gemini 4 Neon (Medium)** and **GPT-6.3 Astra (Medium)** against `/root/dev/amenus-ui`.
>
> **Disposition:** 10 original points → **2 CUT**, **1 MERGED**, **7 KEPT/MODIFIED**, **4 NEW gaps ADDED** (11 actionable items total).

---

## P0 — Critical / Blocking

### 1. Fix legacy scoped dark mode & unify nested scheme boundaries _(was #2 + merged #5)_

- **Where:** `scripts/profile-compiler.mts:128-145`, `scripts/check-profiles.mjs:20-47`, `scripts/check-architecture.mjs:64-87,132-139`, `packages/ui/src/system/translate.ts:151-204`, `packages/ui/src/styles/core.css:13`, `packages/ui/src/components/chart.tsx:7,87-99`
- **Problem:**
  - `profile-compiler.mts:144` emits `[data-design-system="<id>"].dark` (same-element only), so any descendant `<div data-design-system="linear">` inside `<html class="dark">` drops all `tokens.dark` and `tokens.retinaDark` overrides.
  - Both `check-profiles.mjs:20-47` **and** `check-architecture.mjs:77-87` (`hasBareRootOrDark`, which expands `:is(...)` and rejects `.dark ...`) currently block the ancestor-dark selector.
  - Even `translate.ts:151`'s `:is(.dark [data-design-system], [data-design-system].dark)` fails for arbitrary nesting like `<html class="dark"><section class="light"><div data-design-system="linear">` because the outer `.dark` still matches.
- **Actionable spec:**
  - Establish a single scheme precedence contract across both compilers: nearest explicit scheme boundary wins, same-element scheme classes win over inherited schemes, and simple adaptive colors continue using `light-dark()`.
  - Update `profile-compiler.mts`, `check-profiles.mjs`, and `check-architecture.mjs` (validate the exact scoped selector structure rather than broadly allowing bare `.dark`), and emit `.light` resets at equal specificity after dark overrides.
  - Extend `profile-contract.mjs` beyond `document.documentElement` with descendant fixtures (`dark → light → profile`, `light → dark → profile`, `dark → light → dark`) at both 1× and 2× DPR.
  - **System auto mode (`P2` extension):** Keep class-based default (never flip `:root` to `color-scheme: light dark` by default, which breaks light-only apps on dark OSes). Add opt-in `html.system` / `data-color-scheme="system"` paired with `@media (prefers-color-scheme: dark)` where no explicit `.light`/`.dark` overrides it, and emit `light-dark(${light}, ${dark})` in `chart.tsx:89-99`.

### 2. Wire remaining 11 of 13 portaled primitives to `useDesignSystemPortalContainer()` & fix portal-host hazards _(was #4)_

- **Where:** `packages/ui/src/system/design-system.tsx:42-62`, `packages/ui/src/components/{dialog,alert-dialog,popover,tooltip,combobox,context-menu,hover-card,navigation-menu,sheet,drawer,toast,dropdown-menu,menubar}.tsx`
- **Problem:**
  - Only 2 of 13 portaled primitives (`SelectContent` at `select.tsx:75-77`, `DropdownMenuContent` at `dropdown-menu.tsx:29-31`) pass `container={portalContainer}`. The other 11 (`Dialog`, `AlertDialog`, `Popover`, `Tooltip`, `Combobox`, `ContextMenu`, `HoverCard`, `NavigationMenu`, `Sheet`, `Drawer`, `Toast`, plus the exported `DropdownMenuPortal` wrapped by `MenubarPortal`) omit it.
  - Mounting `<div ref={setHost} data-design-system-portal="" />` _inside_ the scoped `<div data-design-system={scope}>` (`design-system.tsx:59-62`) creates two hazards: (a) any ancestor with `transform`, `filter`, `contain`, or `overflow: hidden` clips/traps `position: fixed` modals/sheets/drawers/toasts; (b) `host` is `null` on initial render, and `portalContainer ?? undefined` collapses "scoped host awaiting mount" into "unscoped `document.body`" (whereas Base UI `FloatingPortal` supports `null` to delay mounting).
- **Actionable spec:**
  - Centralize portal container resolution inside `*Portal` wrappers (`container={container ?? portalContainer ?? undefined}`, preserving explicit caller `container` including intentional `null`, and distinguishing unscoped `undefined` from pending scoped `null`).
  - Have `DropdownMenuContent` render `<DropdownMenuPortal>` instead of raw `MenuPrimitive.Portal`.
  - Evaluate mounting a dedicated `document.body` portal host stamped with `data-design-system={scope}` (mirroring local scheme) for fixed viewport overlays, or explicitly document and test clipping boundaries.
  - Add integration tests for Dialog + Combobox, Dropdown + Submenu, Sheet + Tooltip, and two sibling profiles (checking focus return, inertness, clipping, and computed styles).

### 3. Resolve `@scope` Firefox 128–145 compatibility mismatch & runtime `<style precedence="amenus">` cascade hazard _(ADDED — Neon)_

- **Where:** `packages/ui/src/system/translate.ts:695`, `packages/ui/src/system/design-system.tsx:47`, `docs/design-systems.md:39`, `packages/ui/src/styles/core.css:5-6`
- **Problem:**
  1. `translate.ts:695` wraps all runtime component rules in `@scope (${selector}) to ([data-design-system])`, yet `docs/design-systems.md:39` promises **Firefox 128+** (`@scope` only shipped in Firefox 146 — silently dropping all runtime component rules in Firefox 128–145).
  2. When `<DesignSystem>` injects `<style precedence="amenus">` alongside `@amenus/ui/core.css`, the relative insertion order between React's `precedence` bucket and bundler CSS links is not guaranteed, allowing `@layer components` in `recipes.css` to win over runtime rules depending on bundler/SSR ordering.
- **Actionable spec:** Either raise the documented browser support floor for runtime `@scope` or emit a non-`@scope` fallback; establish explicit `@layer` ordering so runtime component rules deterministically beat legacy `recipes.css` when both are loaded.

---

## P1 — High Impact

### 4. Isolate legacy named-profile component recipes from nested providers _(ADDED — Astra)_

- **Where:** `scripts/profile-compiler.mts:96-115`, `packages/ui/src/system/translate.ts:693-695`, `apps/studio/src/components/showcase/json-parity-page.tsx:272-281`
- **Problem:** `profile-compiler.mts:98-102` excludes named descendants from neutral rules, but wraps named profiles in a broad `[data-design-system="<id>"] { ... }` descendant selector. A legacy Linear ancestor therefore continues matching controls inside a nested Cult, Neutral, or runtime JSON provider (the parity page explicitly works around this by stripping `data-design-system` from `<html>` at `json-parity-page.tsx:272-281`).
- **Actionable spec:** Add an explicit nested-provider boundary (e.g., `@scope` aligned with #3, or `:not(...)` exclusions) to legacy named profile rules, update `check-profiles.mjs` / `check-architecture.mjs`, and verify `Linear → Cult`, `Cult → Linear`, `Linear → Neutral`, and legacy ↔ runtime nesting with stylesheet order reversed.

### 5. Fix `@custom-variant dark` leaking into `.light` subtrees nested inside `html.dark` _(ADDED — Neon)_

- **Where:** `packages/ui/src/styles/core.css:13`, `docs/design-systems.md:37`, `packages/ui/src/system/translate.ts:152`
- **Problem:** Both `design-systems.md:37` and `translate.ts:152` support nesting a `.light` container inside `html.dark`, but `core.css:13` defines `@custom-variant dark (&:is(.dark *));`, which matches every descendant of `html.dark` even inside `.light` (breaking any component using Tailwind `dark:*` utilities).
- **Actionable spec:** Tighten `@custom-variant dark` to exclude `.light` subtrees (paired with eliminating component `dark:` overrides in Category 02).

### 6. Add semantic CSS-type validation & browser contract verification for runtime JSON profiles _(ADDED — Astra)_

- **Where:** `packages/ui/src/system/schema.ts:43-89,345-356`, `scripts/profile-contract.mjs:246-285`, `scripts/check-profiles.mjs:106-135`
- **Problem:** `schema.ts` validates string syntax generically without distinguishing CSS value categories. Mutating `color.primary = "{radius.base}"` or `color.primary = "12px"` passes `validateProfile()` (`ok: true`) and emits invalid CSS `--primary: 8px;`. Meanwhile `check-profiles.mjs` only runs browser grammar checks against legacy-generated CSS, not runtime JSON output.
- **Actionable spec:** Reject incompatible cross-category `{ref}` targets in `schema.ts` and feed runtime `translateProfile()` output into `check-profiles.mjs` browser validation across all 4 `(light|dark) × (1x|2x)` quadrants, reporting JSON path, referenced path, and failing quadrant.

### 7. Split runtime JSON (`version: 1`) catalog expansion from shipping a measured `vercel` (Geist) profile _(was #1)_

- **Where:** `packages/ui/src/system/types.ts:212-218`, `packages/ui/src/system/schema.ts:110-250`, `packages/ui/src/styles/fonts/geist.css`, `packages/ui/src/styles/profiles/cult/profile.json:4-75`
- **Problem:** Coupling full 50-component migration onto the Pure-JSON engine (`version: 1`, not "v2") with shipping a Vercel/Geist profile stalls both. Additionally, `schema.ts` currently hardcodes Linear-specific quirks as required top-level fields (`labeledNonDefaultIconOffset`, `alternatePaddingBlock`, `closedArrowColor`, `checkEndSpacing`, `softDangerBackgroundClip`), which will become unmaintainable across 50 components.
- **Actionable spec:**
  1. **Refactor & expand runtime JSON incrementally:** Generalize overfit component contracts into clean structural primitives before expanding beyond the 5-component slice; prioritize shared popups, menus, dialogs, selection controls, and table rows with side-by-side parity before retiring each legacy recipe.
  2. **Create `vercel` (Geist) independently:** Follow `docs/profile-cloning.md` with a measured `spec.md` + `reference.json` for Vercel Dashboard controls, menus, fields, focus rings, border/shadow composition, and dark surfaces (treat specific pixel/radius figures as hypotheses until measured; keep Geist opt-in).

### 8. Strengthen contrast validation & add `@media (forced-colors: active)` fallbacks _(was #9)_

- **Where:** `scripts/profile-contract.mjs:319-352`, `packages/ui/src/styles/core.css`, `packages/ui/src/system/translate.ts:393-395,443-450`
- **Problem:** `profile-contract.mjs` checks 7 root pairs (4 at `4.5:1`, 3 regression floors at `2:1`/`3:1`) and skips muted text, placeholders (`--ui-placeholder`), secondary text, and rendered component states (`--intent-ink`/`--intent-tint` are component-local). Furthermore, shadow-framed controls (`field.frame.mode: "inset"`, `picker.frame.mode: "painted"` `::after`, `card.frame.mode: "ring"`, `button.outlineFrame.mode: "inset"`) lose all borders in Windows High Contrast Mode (`forced-colors: active`).
- **Actionable spec:**
  - Add a compact `@media (forced-colors: active)` stylesheet block restoring `1px solid ButtonBorder` / `CanvasText` / `Highlight` on shadow-framed controls (avoid blanket `forced-color-adjust: none`).
  - Expand `profile-contract.mjs` to check `--muted-foreground` on `--background`/`--card`/`--popover`, `--ui-placeholder` on composited `--ui-field`, and `--secondary-foreground` on `--secondary`, plus rendered component checks for badges, buttons, menus, and invalid/focused fields.
  - Keep APCA (Lc) diagnostic/advisory with explicit exception lists so authentic cloned profiles (e.g., Linear's indigo) aren't distorted to satisfy a rigid WCAG 2.x ratio.

---

## P2 — Infrastructure & Guardrails

### 9. Replace ad-hoc `z-50` stacking with a safe overlay stacking policy _(was #7)_

- **Where:** `packages/ui/src/components/{dialog,alert-dialog,popover,tooltip,dropdown-menu,select,combobox,context-menu,hover-card,sheet,drawer,toast}.tsx`
- **Problem:** Every overlay hardcodes `z-50` (and `ToastViewport`'s `z-50` traps `Toast`'s `z-[calc(1000-var(--toast-index))]`). **Critical correction:** the original audit proposed `--ui-z-popover < --ui-z-modal`, which breaks `<Select>`, `<DropdownMenu>`, `<Combobox>`, and `<Popover>` opened _inside_ a `<Dialog>`, `<Sheet>`, or `<Drawer>`.
- **Actionable spec:** Keep modal and popover at a shared overlay layer (letting Base UI portal mount order stack nested overlays naturally) or enforce `modal < popover`, elevate notifications (`--ui-z-toast`) only if toasts should reliably clear modals, and keep `--ui-z-*` as mechanical defaults in `core.css` (never per-profile JSON).

### 10. Validate `tailwind-merge` registration against `@theme inline` in `check-architecture.mjs` _(was #10)_

- **Where:** `packages/ui/src/lib/utils.ts:4-11`, `packages/ui/src/styles/core.css:15-80`, `scripts/check-architecture.mjs:24-41`
- **Problem:** `utils.ts` manually lists `text: ["chat", "control"]` and `shadow: ["menu", "dialog", "tooltip", "control", "popup"]`; new custom `--text-*`, `--shadow-*`, or non-default `--radius-*` entries silently misclassify in `cn()` (verified: `cn("text-future text-foreground")` strips `text-future`).
- **Actionable spec:** Keep `utils.ts` static for shadcn registry copy-paste, and extend `check-architecture.mjs` (using its existing PostCSS dependency) to parse `@theme inline` and run behavioral `cn()` coexistence/conflict assertions across all custom text, shadow, and radius utilities (excluding `--*--line-height` metadata).

### 11. Architectural decision: runtime JSON public `{ref}` inlining vs `:root` CSS brand overrides _(was #3 — Reviewer Split)_

- **Where:** `packages/ui/src/system/resolve.ts:20-35`, `packages/ui/src/system/translate.ts:22-25,155-167`, `docs/design-systems.md:41-52`, `docs/json-profile-architecture.md:28`
- **Reviewer split:**
  - **Neon (`KEEP P1`):** `design-systems.md:41-52` promises unlayered `:root { --primary: ... }` brand overrides; keeping `resolveProfile()` literal for JS inspection while emitting `var(--...)` for public-to-public links restores CSS override reactivity and eliminates duplicated dark rules in `baseRules()`.
  - **Astra (`CUT`):** `json-profile-architecture.md:28` intentionally establishes JSON-first `withTokens()` customization; Linear defines independent hover/active/selected values anyway; and CSS aliases still don't recompute when overridden on a descendant element.
- **Actionable spec:** Make an explicit product decision between **JSON-only (`withTokens()`)** vs **hybrid CSS `:root` reactivity**, document the supported override boundary clearly, and add propagation tests for whichever contract is chosen.

---

## Filtered Out (Cut by Unanimous Review Consensus)

- **CUT — `@property` registrations for transitions _(was #6)_:** Factually wrong CSS premise — `surfaces.mts:122-123` and `translate.ts:449-450` transition standard CSS properties (`box-shadow`, `background-color`, `border`, `color`), which browsers already interpolate smoothly when custom properties change. Worse, registering `--intent` breaks `--intent: initial` fallback (turning solid buttons transparent) and breaks `light-dark()` inheritance into nested `.light`/`.dark` subtrees.
- **CUT — Independent `density` axis (`compact`/`default`/`comfortable`) _(was #8)_:** Over-engineered and conflicts with pixel-snapped profile cloning (CSS multipliers yield fractional pixels and blurry icons). Amenus already provides aligned component density via `size="xs" | "sm" | "default" | "lg"`, `toolbarVariants`, `Card size="sm"`, and semantic `--ui-space-*` roles (`docs/design-systems.md:54-95`).
