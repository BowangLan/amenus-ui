# Remaining limitations of constrained JSX collection management

This document records the boundaries and open gaps observed while implementing, verifying, and evaluating Amenus UI's seven collection management patterns.

## 1. Static verification & decision-model boundaries

- **Eligibility coverage is intentionally conservative.** Typed inherited context (`app.context.json` / `<Name>.context.json` with `inputs`, `conventions`, `containerRole`) now lets `pnpm check:compositions` enforce real semantic eligibility rules (for example, rejecting `context-only` and `reveal-on-hover` when `inputs` includes `"touch"`, and rejecting `context-only` when `"context-menu"` is absent from `conventions`). Higher-level preferences such as motion, visual density, or scale-driven thresholds are not yet modeled as typed context fields.
- **Unmapped secondary props are not checked against prose rationale.** The checker enforces 1-to-1 pattern mappings on each component's primary decision prop (`layout`, `mode`, `placement`, `access`, `presentation`), but secondary options such as `density="compact" | "default"`, `stickyHeader`, and `rowActionBehavior` are not mapped to distinct pattern IDs. During Stage 2 of the `InvoiceLedger` evaluation, a fresh agent left `density="default"` despite a prompt asking for a compact list, and static checks accepted it.
- **Truthfulness of site-specific `context[]` and domain fit still require human review.** `pnpm check:compositions` verifies inherited eligibility rules, parent-chain validity, default-departure coverage, and cross-file pattern ID alignment, but cannot verify that site-specific prose facts in `context[]` are accurate or optimal (as seen in Pass 1 `CustomerDirectory` before `detail-opening.md` sharpened the `sheet` vs. `adjacent-inspector` contrast).

## 2. Architecture & existing blocks

- **Pattern runtime sits beside existing blocks rather than replacing them.** `packages/ui/src/patterns/` composes the exact same Amenus primitives (`Table`, `Item`, `Card`, `Collapsible`, `Tabs`, `Select`, `DropdownMenu`, `ContextMenu`, `Sheet`, `AlertDialog`, etc.) and the same typed-recipe CSS pipeline (`collectionRecipe`), but does not wrap existing `packages/ui/src/blocks/*` (`blocks/data-table/default.tsx`, `blocks/toolbar/action-bar.tsx`, `blocks/detail-inspector/docked.tsx`), which hardcode domain fixtures and stores. Consolidating shared collection blocks onto the pattern runtime is left for a follow-up refactor so existing block previews remain untouched in this stack.
- **Side-by-side Chromium visual capture of Arm A vs. Arm B** was not automated into the CI suite; Arm A's five reference pages were visually verified in Chromium (light & dark, 1440px & 375px), while Arm B's token/contrast and accessibility defects were established by static inspection and `oxlint`.

## 3. Application binding coupling

- **Runtime data slicing still lives in the application binding.** Switching `<CollectionPagination>` between `mode="page-controls"`, `mode="load-more"`, and `mode="show-all"` updates the UI chrome immediately, but the application's binding hook or query layer must also supply the corresponding item slice (e.g., `pagingMode: "all"` vs. `"page"`). The static checker cannot inspect runtime server pagination queries.
- **Capabilities must be exposed before authoring.** Authors cannot invent ad-hoc client-side transforms, computed columns, or browser API side effects inside `*.ui.tsx`; new fields, filters, or commands require typed additions to the application's `CollectionBindings`.

## 4. Interaction and layout patterns outside the first contract

- **Responsive inline view/draw overflow (`More` menu).** As surfaced by the `TournamentMatches` stress test (_"5–10 active draws listed inline in the toolbar with a More button at the end"_), `CollectionNarrowing`'s `views` binding currently renders a flat `<TabsList>` without a width-aware overflow menu. Supporting responsive inline views with automatic overflow into a trailing `More` dropdown is a concrete candidate for the next pattern pass.

- **Inline per-cell property editors.** Workflows like Linear's row-level status, priority, label, and assignee popover pickers directly inside a list row are not yet represented as interactive constrained field kinds. Today, edits run through `RowActions` commands or detail-panel actions.
- **Compound boolean filter builders.** `CollectionNarrowing` supports inline facet pickers (`visible-controls`), grouped radio/checkbox menus (`filter-menu`), and space-separated `key:value` queries (`structured-query`), but not nested boolean logic (`(A AND B) OR (C AND NOT D)`), date-range pickers, or saved/shareable filter views.
- **Multi-column secondary sorting and drag-and-drop ordering.** `CollectionSort` models a single active sort key + direction; Shift-click tie-breaker columns and manual drag-and-drop row reordering are not yet supported.
- **Cross-page server-wide selection.** `CollectionSelection` handles multi-selection across loaded/visible items and reports `totalCount`, but does not yet implement Gmail/GitHub-style "Select all 10,000 matching records across all pages" banners.
- **Virtualized 10k–100k row rendering and automatic infinite scroll.** Large datasets rely on `page-controls` or explicit `load-more`. Windowed virtualization and scroll-triggered infinite feeds are intentionally deferred until keyboard focus restoration and scroll anchoring are verified across profiles.
- **Cross-profile visual matrix.** All five reference compositions were verified interactively in Chromium on `neutral` (light and dark, 1440px and 375px) per the routine verification workflow in [impact.md](../impact.md). An explicit `pnpm verify --full` cross-profile visual sweep across all installed product profiles (Vercel, Linear, Notion, etc.) remains a release-gate step before publishing `@amenus/ui/patterns/collection` as a registry item.
