# Category 05: Geometry, Component Token Coverage & Ergonomics

> This is the original review. See the [maintenance guide](README.md) for current behavior, verification steps and open gaps. Source line numbers below refer to the pre-change code.

> **Review status:** Dual-reviewed independently by **Gemini 4 Neon (Medium)** and **GPT-6.3 Astra (Medium)** against `/root/dev/amenus-ui` (including in-memory Tailwind v4.3.5 CSS compilation).
>
> **Disposition:** 11 original points → **1 CUT** (orphan scrollbar classes false positive), **1 MERGED**, **9 KEPT/MODIFIED**, **3 NEW component/geometry bugs ADDED** (12 actionable items total). _(Cross-category items already tracked in Cat 01/04—portals and overlay reduced-motion—are not duplicated here.)_

---

## P0 / P1 — High Impact & Real Component Bugs

### 1. Gate mobile `16px` input zoom protection on pointer capabilities & editable controls only _(was #3)_

- **Where:** `packages/ui/src/styles/recipes.css:529-534`, `packages/ui/src/system/translate.ts:370-371`, `packages/ui/src/components/{button.tsx:79, input-group.tsx:37,103}`
- **Problem:**
  - Both `recipes.css:529-534` and `translate.ts:370-371` force `.ui-field-text { font-size: 1rem; }` below `48rem` (768px) viewport width—causing inputs in narrow desktop windows/Electron split-panes `< 768px` to jump to `16px` (`24px` line-box with `leading-normal`, overflowing `20px` `xs` and `24px` `sm` fields).
  - **Missed selector bug:** `.ui-field-text` is also applied to non-editable elements (`PickerButton` at `button.tsx:79`, `InputGroupAddon` at `input-group.tsx:37,103`), which never trigger iOS Safari auto-zoom.
- **Actionable spec:**
  - Apply zoom protection only to editable inputs/textareas (keeping labels, adornments, and `PickerButton` at their configured sizes), gated on pointer capability (`@media (pointer: coarse) and (hover: none)` or `any-pointer: coarse` for hybrid devices) with `font-size: max(1rem, var(--ui-field-text, var(--ui-text)))` so `>= 16px` inputs aren't shrunk.
  - **Cut `--ui-field-mobile-text`:** `16px` is a WebKit zoom threshold, not a brand design variable.
  - Pair with coarse-pointer `min-height` on `xs`/`sm` text inputs (see #6) so `16px` text never clips inside a `20px`/`24px` box on touch devices.

### 2. Fix `Tabs` not forwarding `orientation` to Base UI _(ADDED — Astra A)_

- **Where:** `packages/ui/src/components/tabs.tsx:7-14`
- **Bug:** `Tabs` destructures `orientation = "horizontal"` and writes `data-orientation={orientation}`, but **never passes `orientation={orientation}` to `TabsPrimitive.Root`**. Base UI therefore defaults to horizontal keyboard navigation and `aria-orientation="horizontal"` even on visually vertical tab lists.
- **Actionable spec:** Forward `orientation={orientation}` to `TabsPrimitive.Root` and verify Up/Down arrow navigation, ARIA orientation, and indicator placement in LTR and RTL (do this before indicator token work).

### 3. Fix `Slider` rendering two overlapping thumbs for scalar/omitted values _(ADDED — Astra B)_

- **Where:** `packages/ui/src/components/slider.tsx:12-16,39-44`
- **Bug:** `slider.tsx:12-16` falls back to `[min, max]` whenever `value` and `defaultValue` are not arrays, causing lines 39–44 to render **two overlapping thumbs** (duplicate accessible controls and ambiguous hit targets) for every single-value slider!
- **Actionable spec:** Derive thumb count from `value ?? defaultValue`, rendering 1 thumb for scalar/omitted values and `arr.length` thumbs only for array ranges; verify tab stops and accessible names.

### 4. Add viewport `max-height` & scrollable-body budgets to `Dialog`, `AlertDialog`, `CommandDialog`, and `Sheet` _(ADDED — Both Neon & Astra)_

- **Where:** `packages/ui/src/components/{dialog.tsx:55, alert-dialog.tsx:48, command.tsx:55,94, sheet.tsx:54,122}`
- **Problem:** `DialogContent` and `AlertDialogContent` center via `fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2` with no `max-h-[calc(100dvh-2rem)]` or scrollable body region; `CommandDialog` combines `top-1/3`, `overflow-hidden`, and fixed list height; `SheetBody` lacks a constrained scroll container. On short viewports, landscape phones, or zoomed text, headers/close buttons and footer actions clip off-screen.
- **Actionable spec:** Add `max-h-[calc(100dvh-2rem)]` + flex-column layout with `min-h-0 overflow-y-auto overscroll-contain` body regions so headers and footer actions remain reachable across viewport heights.

### 5. Route all structural dividers through `--ui-content-border` & `--ui-content-border-width` _(was #6)_

- **Where:** `packages/ui/src/components/{separator.tsx:10, table.tsx:32,42, card.tsx:112,157,169, resizable.tsx:41, dialog.tsx:97, alert-dialog.tsx:75, tabs.tsx:45, command.tsx:72,141, select.tsx:143, sheet.tsx:54}`, `packages/ui/src/styles/recipes.css:672`
- **Problem:** All of these hardcode `1px` (`h-px`, `w-px`, `border-b`, `border-t`, `divide-x`) and `bg-border`, ignoring `--ui-content-border` and `--ui-content-border-width`. On Linear 2× Retina (`--thin-pixel: 0.5px`), `<Separator />` and table/footer dividers render twice as thick as adjacent `.ui-content-divider` rules.
- **Actionable spec:**
  - Route passive structural dividers and card/dialog/table boundaries through `--ui-content-border-width` and `--ui-content-border` (preserving cell-owned table borders, last-row exclusion, and Linear's independently calibrated action-menu dividers).
  - On `ResizableHandle` (`resizable.tsx:41`), decouple the centered profile-width visual rule from the draggable hit lane, and widen the hit lane from `after:w-1` (`4px`) to `after:w-2` (`8px`).

### 6. Refine pointer hit-slop & compact touch ergonomics by interaction context _(was #4)_

- **Where:** `packages/ui/src/components/{checkbox.tsx:12, radio-group.tsx:20, switch.tsx:18, slider.tsx:43, toast.tsx:127}`, `packages/ui/src/styles/recipes.css:98-114`
- **Fact-check:** `recipes.css:98-114` already expands `.ui-compact-row` to `36px` on coarse pointers and clears nested vertical slop for checkbox/switch labels. Stripping all fine-pointer slop from a `14px` standalone checkbox or slider thumb hurts mouse usability, while inflating visual heights of inline toolbar buttons to `44px` breaks toolbar density and button-group seams.
- **Actionable spec:**
  - Keep small fine-pointer slop (`after:-inset-1`) on `Slider` thumbs and standalone `14px` checkboxes where clear; scope wide `after:-inset-x-3 after:-inset-y-2` slop to `pointer-coarse:` on `Checkbox`, `RadioGroupItem`, and `Switch` (and suppress nested slop inside clickable rows).
  - For compact inline controls on touch devices, apply `--ui-touch-min` via an invisible `::after` hit-target expansion (preserving visual height) and allocate layout spacing between adjacent touch controls so targets don't overlap; reserve visual `min-height` expansion for stacked rows and coarse-pointer text inputs (from #1).

### 7. Add axis-specific `overscroll-contain` to actual overlay & horizontal scrollers _(was #9)_

- **Where:** `packages/ui/src/components/{dropdown-menu.tsx:43, context-menu.tsx:49, select.tsx:91, command.tsx:94, sidebar.tsx:364, code-block.tsx:151, table.tsx:10}`
- **Fact-check corrections:** 5 components (`Combobox`, `DrawerContent`, `Timeline`, `MessageScroller`, `Attachment`) **already** set `overscroll-contain`/`overscroll-x-contain` (not 2). Furthermore, `DialogContent`, `SheetContent`, and `PopoverContent` aren't scroll containers by default, so adding `overscroll-contain` on their outer wrappers is a CSS no-op; generic `<ScrollArea>` should leave containment opt-in so embedded panels can chain scroll when desired.
- **Actionable spec:**
  - Add `overscroll-y-contain` to confirmed vertical overlay/panel scrollers: `DropdownMenuContent` (`dropdown-menu.tsx:43`), `ContextMenuContent` (`context-menu.tsx:49`), `SelectContent`/`SelectList` (`select.tsx:91`, accounting for Base UI `alignItemWithTrigger`), `CommandList` (`command.tsx:94`), `SidebarContent` (`sidebar.tsx:364`), and scrollable dialog/sheet body regions from #4.
  - Add `overscroll-x-contain` to horizontal scrollers (`CodeBlockContent` at `code-block.tsx:151` and `Table` container at `table.tsx:10`) to prevent accidental macOS trackpad back/forward navigation.

### 8. Fix `Tabs` magic indicator offsets, `Command` spacing, and optical `Dialog`/`Sheet` close & footer alignment _(was #1 + merged #10)_

- **Where:** `packages/ui/src/components/{tabs.tsx:45,60, dialog.tsx:64,97, alert-dialog.tsx:75, sheet.tsx:63, card.tsx:112, table.tsx:42, command.tsx:55,71-72,126, kbd.tsx:8,16-18, scroll-area.tsx:35}`
- **Fact-check corrections:** `Kbd` already uses `--ui-key`, `--ui-sans`, `--ui-radius-sm`, `--accent`, `--input` (and note a small TS bug: `KbdGroup` at `kbd.tsx:16-18` types `ComponentProps<"div">` while rendering `<kbd>`). `CommandDialog` (`command.tsx:55`) already sets `translate-y-0`, so changing height doesn't recenter the input. `DialogFooter`, `AlertDialogFooter`, `CardFooter`, and `TableFooter` all share `bg-muted/50`.
- **Actionable spec (keep minimal — avoid speculative token families):**
  - **`Tabs`:** Replace magic `bottom-[-5px]` (breaks in ChatGPT/Luma where `--ui-space-detail` is `6px`) with `bottom-[calc(-1*(var(--ui-space-detail)+var(--ui-content-border-width)))]`, and replace physical `-right-1` with logical `-end-1`.
  - **`DialogClose` & `SheetClose`:** Replace physical `top-2 right-2` / `top-3 right-3` with logical optical insets derived from gutter minus icon padding (`top-[calc(var(--ui-dialog-gutter)-4px)] end-[calc(var(--ui-dialog-gutter)-4px)]` for `Dialog`; `--ui-space-section` for `Sheet`), reserving header space for long titles.
  - **`Command`:** Wire `command.tsx:71-72` to `p-(--ui-menu-padding) pb-0` + `--ui-content-border`, `command.tsx:126` to `--ui-menu-item-gutter`, and evaluate `top-[min(18vh,10rem)]` alongside the viewport-height budget in #4.
  - **Footers:** If profiles need footer fill distinct from `bg-muted/50`, introduce one shared `--ui-surface-subtle` token across `DialogFooter`, `AlertDialogFooter`, `CardFooter` (preserving `plain`), and `TableFooter`.
  - **`Kbd` & `ScrollArea` (`P2`):** Only expose `--ui-key-shadow` / `--ui-scrollbar-size` if a profile spec calls for them; consider Base UI `data-hovering`/`data-scrolling` opacity fade on `ScrollArea` with keyboard/drag accessibility checks.

### 9. Align `InputOTP` and `Calendar` with profile field/focus tokens, RTL logical edges, and reduced motion _(was #11)_

- **Where:** `packages/ui/src/components/{input-otp.tsx:35,58,66, calendar.tsx:33,88,92,99,104,162,180}`
- **Problem:** `InputOTPSlot` uses `bg-background` instead of `bg-field`, hardcodes `ring-ring/50`, and runs unguarded `animate-caret-blink`. `Calendar` hardcodes `p-2` (line 33), `mt-2` (line 88), `dark:hover:text-foreground` and double focus rings (`CalendarDayButton` programmatically focuses the `Button` while also painting `group-data-[focused=true]/day:ring-1 ring-ring/50`), plus **physical `rounded-l`/`rounded-r`/`left-0`/`right-0` that break RTL** despite rotating chevrons on lines 34–35.
- **Actionable spec:**
  - **`InputOTP`:** Wire `bg-field`, `hover:border-field-hover`, and `--ui-field-focus`/`--ui-field-ring` while preserving contiguous slot seams (do **not** apply `.ui-entry` wholesale); guard caret with `motion-safe:animate-caret-blink`.
  - **`Calendar`:** Replace `p-2`/`mt-2` with `--ui-space-inline`/`--ui-space-detail`, consolidate to one focus ring, audit `dark:hover:text-foreground` on selected days, and migrate physical `rounded-l`/`rounded-r`/`left-0`/`right-0` to logical `rounded-s`/`rounded-e`/`start-0`/`end-0`.

---

## P2 — Polish & Optical Refinements

### 10. Apply concentric nested border radii (`inner = max(2px, outer - padding)`) selectively to flush-nested surfaces _(was #2)_

- **Where:** `packages/ui/src/styles/neutral.json:49,150,162-163`, `packages/ui/src/styles/profiles/{linear,cult,chatgpt,framer,luma}/profile.json`, `packages/ui/src/system/translate.ts:552-554`
- **Fact-check corrections:** Do **not** overwrite Linear's explicitly measured action-menu geometry (`12px` outer / `8px` highlight / `6px` inset, where `--ui-menu-padding` is a 2-value shorthand `var(--ui-menu-gutter) 0` invalid in `calc()`), and do **not** apply concentric subtraction to `Card` (`12px - 16px`) or `DialogFooter` (which is flush-bleed via negative margins).
- **Actionable spec:** On neutral and uniform-inset nested chrome (e.g., neutral popups/menus where `8px` outer with `4px` uniform padding currently pairs with `6px` inner), derive **inner from outer** (`max(2px, calc(outer - padding))`) so the outer silhouette stays stable while avoiding corner pinching. Preserve explicitly measured profile specs.

### 11. Unify competing button optical icon-inset mechanisms & split `loading` into a separate API feature _(was #7)_

- **Where:** `scripts/profile-recipes/{surfaces.mts:5-38, actions.mts:110-116}`, `packages/ui/src/system/{translate.ts:222-240,301-302, schema.ts:122}`, `packages/ui/src/components/button.tsx`
- **Critical CSS spec correction:** The originally proposed `:has(> svg:first-child:not(:only-child))` selector **is broken** for `<Button><PlusIcon />Create</Button>` because CSS structural pseudo-classes ignore text nodes (so `<svg>` is `:only-child`!). Meanwhile, the codebase already has two competing offset mechanisms (`iconInset` in `surfaces.mts:5-38` and `labeledNonDefaultIconOffset` in `actions.mts:110-116`).
- **Actionable spec:**
  - Keep explicit `data-icon="inline-start"|"inline-end"` markers (or `leadingIcon`/`trailingIcon` props that stamp them) and unify `iconInset` + `labeledNonDefaultIconOffset` into one per-size inset contract across `xs`/`sm`/`default`/`lg` (defaulting to ordinary gutters).
  - Track `Button` `loading` separately: use Base UI `focusableWhenDisabled={loading}` + `aria-busy` + `data-loading` hiding non-spinner children via `visibility: hidden` and overlaying an absolute-centered spinner (preserving intrinsic width, accessible name, and reduced motion).

### 12. Constrain overlay collision widths & clean up `Sheet` edge transitions _(was #8)_

- **Where:** `packages/ui/src/components/{popover.tsx:39, hover-card.tsx:37, select.tsx:91, sheet.tsx:29,54}`
- **Fact-check & cuts:**
  - **Cut JS `sideOffset` & default-width tokenization:** Base UI's `Positioner` `sideOffset` takes a JS `number` (reading `getComputedStyle` adds layout thrash and SSR risk), and callers already override `w-72`/`w-64` via `className`.
  - **Cut default popup arrows:** Keep arrows out of the core audit (if ever added, ship strictly opt-in `TooltipArrow`/`PopoverArrow` primitives).
- **Actionable spec:** Constrain fixed-width popovers/hover-cards/selects to `max-w-(--available-width)` so they never overflow narrow viewports; on `SheetContent` (`sheet.tsx:54`), prioritize `motion-reduce:transition-none` (paired with Category 04 #1) and evaluate full-edge `translate-*-full` slide without panel opacity fade to match `Drawer`.

---

## Filtered Out (Cut — False Positive)

- **CUT — "Undefined orphan scrollbar classes" & global native scrollbar override _(was #5)_:** Both reviewers verified via Tailwind v4.3.5 compilation that `scrollbar-thin`, `scrollbar-gutter-stable`, `scrollbar-thumb-transparent`, and `scrollbar-track-transparent` in `code-block.tsx:151` and `message-scroller.tsx:43` are **built-in Tailwind v4.3.5 utilities that emit real CSS** (`scrollbar-width: thin`, `scrollbar-gutter: stable`, `scrollbar-color`). Forcing global thin scrollbars and `scrollbar-gutter: stable` on all native scrollers would alter content widths and platform conventions (and note: in Chromium 121+, standard `scrollbar-color`/`scrollbar-width` disables `::-webkit-scrollbar`). If branded native scrollbars are ever desired, opt in per surface via Tailwind's built-in `scrollbar-thumb-(--ui-scrollbar) scrollbar-track-transparent`.
