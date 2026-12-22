# Collection management evaluation: Constrained JSX vs. Direct LLM generation

This report evaluates Amenus UI's constrained JSX + JSON decision architecture across all seven collection management areas using independent fresh **`codex` (`gpt-6-luna`, `reasoningEffort: medium`)** agent sessions.

## 1. Implementation loop across five product contexts

Before running the head-to-head comparison, fresh `gpt-6-luna` (medium) sessions independently designed and implemented five complete collection pages from natural-language product requirements alone (no prior solutions, no pattern IDs supplied in the prompt):

| Context             | Pass            | Presentation                        | Narrowing               | Sorting            | Row actions          | Multi-selection       | Detail opening         | Result nav      | First-try check |
| ------------------- | --------------- | ----------------------------------- | ----------------------- | ------------------ | -------------------- | --------------------- | ---------------------- | --------------- | --------------- |
| `CustomerDirectory` | Pass 1          | `table`                             | `visible-controls`      | `column-header`    | `visible-menu`       | `selection-toolbar`   | `adjacent-inspector`\* | `page-controls` | Pass (1st)      |
| `IssueTriage`       | Pass 1          | `list` (`collapsible`)              | `filter-menu` + `views` | `separate-control` | `button-and-context` | `contextual-commands` | `detail-view`          | `show-all`      | Pass (1st)      |
| `AssetCatalog`      | Pass 1          | `cards`                             | `structured-query`      | `separate-control` | `direct-action`      | `selection-summary`   | `adjacent-inspector`   | `load-more`     | Pass (1st)      |
| `TransferMonitor`   | Pass 1          | `table` (`compact`, `stickyHeader`) | `search-only`           | `column-header`    | `context-only`       | `none`                | `expanded-row`         | `show-all`      | Pass (1st)      |
| `CustomerDirectory` | Pass 2 (rerun)  | `table`                             | `visible-controls`      | `column-header`    | `visible-menu`       | `selection-toolbar`   | `sheet`                | `page-controls` | Pass (2nd)\*\*  |
| `SupportInbox`      | Pass 2 (unseen) | `list` (`compact`)                  | `filter-menu`           | `separate-control` | `reveal-on-hover`    | `selection-toolbar`   | `adjacent-inspector`   | `page-controls` | Pass (1st)      |

\* **Pass 1 finding fed back into guides:** On Pass 1, `CustomerDirectory` chose `adjacent-inspector` despite the requirement _"without cramping the wide table"_. Adding an explicit _Choosing between `sheet` and `adjacent-inspector`_ contrast in [detail-opening.md](../patterns/detail-opening.md) caused a clean fresh rerun (Pass 2) to select `sheet`.

\*\* **Pass 2 checker finding (resolved by canonical ID derivation):** Before canonicalizing pattern IDs to `<problem>.<prop>`, the Pass 2 fresh agent initially cited `item.secondary-actions.visible-menu` for `access="visible-menu"` (which previously mapped to `visible-menu-only`). Pattern IDs now derive directly as `<problem>.<prop>` (`item.secondary-actions.visible-menu`, `item.secondary-actions.button-and-context`, `item.secondary-actions.context-only`).

### Reusable runtime & visual fixes discovered during Chromium verification

Rendering all five generated pages in Chromium (`apps/studio/tests/compositions.mjs`, neutral light & dark at 1440px and 375px) surfaced four shared library bugs—each fixed once in the reusable pattern runtime and recipe rather than per example:

1. **Preserving `data-slot` on `ContextMenuTrigger`:** Base UI's `ContextMenuTrigger` overwrote `data-slot="item"`, `data-slot="table-row"`, and `data-slot="card"` when passed a static `render` element, breaking row flex layout in `IssueTriage`. Fixed in `RowContextMenuShell` using a `render` function that restores the primitive's `data-slot`.
2. **Human-readable `<SelectValue>` labels:** Base UI `<SelectValue />` rendered raw option keys (`"all"`, `"default"`, `"5"`) until explicit resolved labels (`"All plan"`, `"Default order"`, `"5 / page"`) were passed as children in `CollectionNarrowing`, `CollectionSort`, and `CollectionPagination`.
3. **Numeric `TableHead` right-alignment specificity:** `tableRecipe`'s `[data-slot="table-head"] { text-align: start }` overrode `[data-collection-align="end"]` due to alphabetical recipe order. Tightened the selector in `collectionRecipe` to align numeric column headers directly above tabular numbers.
4. **List title truncation and narrow-viewport metadata wrapping:** Long titles paired with `StatusBadge` in split-pane `SupportInbox` overlapped trailing metadata and overflowed 375px viewports by 132px. Added container-query metadata wrapping (`@container collection (max-width: 38rem)`) and `min-width: 0; max-width: 100%` title truncation in `collectionRecipe`.

After those shared fixes, all five compositions passed `pnpm check:compositions`, `oxlint --deny-warnings`, monorepo `pnpm typecheck`, and interactive Chromium Playwright verification with zero console errors and zero horizontal overflow at both 1440px and 375px.

---

## 2. Controlled head-to-head evaluation (`InvoiceLedger`)

Both arms received the **exact same natural-language requirements**, the **exact same seed data & domain definitions** (`INITIAL_INVOICES`), the **exact same Amenus component library**, and the **exact same pattern documentation** (`docs/patterns/*.md`), executed by fresh `codex` (`gpt-6-luna`, medium) sessions:

- **Arm A (Constrained JSX + Decision JSON):** Authored `InvoiceLedgerConstrained.ui.tsx` + `InvoiceLedgerConstrained.decisions.json` using `@amenus/ui/patterns/collection`.
- **Arm B (Direct LLM Generation):** Authored `InvoiceLedgerDirect.tsx` directly using `@amenus/ui/components/*` and `@amenus/ui/lib/icons`.

### Stage 1: Initial implementation from natural-language requirements

Requirements: 5-column finance invoice table (Customer, Invoice ID, Status, Amount, Due date), search + 2 visible facets (Status, Currency), clickable column-header sort, multi-select batch Mark paid / Void (with confirmation and disabled per-row actions during multi-select), visible More row menu (no context menu convention), non-cramping detail overlay, and numbered pagination with range readout.

| Metric                                                    | Arm A (Constrained JSX + JSON)                                             | Arm B (Direct LLM Generation)                                                                                |
| --------------------------------------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Feature TSX lines                                         | **32**                                                                     | 66                                                                                                           |
| Native HTML elements (`<div>`, `<select>`, `<button>`, …) | **0**                                                                      | **49** (23 distinct tags)                                                                                    |
| Inline `style={{ … }}` objects                            | **0**                                                                      | **10** (hardcoded px spacing + colors)                                                                       |
| Unsupported / bypassed primitives                         | **0**                                                                      | Bypassed `Select`, `Sheet`, `AlertDialog`, `Card`, `StatusBadge`, `Avatar`, `Empty`, `TableValue`            |
| Invented non-existent CSS tokens                          | **0**                                                                      | `--ui-surface` (falls back to literal `white` in dark mode), `--ui-overlay`                                  |
| `oxlint --deny-warnings` diagnostics                      | **0**                                                                      | **5 `jsx-a11y` warnings** (non-interactive clickable `<div>`/`<aside>`, raw `role="dialog"`)                 |
| Keyboard accessibility gaps                               | **0**                                                                      | Row click handler on `<TableRow>` with no keyboard activation path; raw modal without focus trap or `Escape` |
| Structured decision records                               | **7 verified records**                                                     | **0**                                                                                                        |
| First-pass check result                                   | Failed 1st run on `visible-menu` vs `visible-menu-only` ID; passed 2nd run | Compiled with `tsc` (`0` TS errors despite 5 a11y warnings & broken dark-mode tokens)                        |

### Stage 2: Subsequent requirement changes (consistency & maintainability)

Two new fresh `gpt-6-luna` (medium) sessions received identical two-part follow-up requirements pivoting **6 of 7 design dimensions** simultaneously:

1. Switch from wide 5-column table to a compact vertical list grouped by collapsible Status sections (`Overdue`, `Open`, `Paid`), show all active cycle invoices without pagination, move sort to a toolbar control, and open details in a full-width detail view with `Escape` return.
2. Pivot to desktop-only context-menu-only row actions (remove More button for maximum customer-name width) and switch batch selection to a bottom contextual command bar so top filters stay visible.

| Metric (Stage 1 → Stage 2)                   | Arm A (Constrained JSX + JSON)                                                               | Arm B (Direct LLM Generation)                                                                                                                                                                                                                                                                      |
| -------------------------------------------- | -------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| JSX lines changed                            | **−6 / +6** (6 declarative prop lines)                                                       | **−25 / +47** (near-complete rewrite; 106-line unified diff)                                                                                                                                                                                                                                       |
| Final TSX lines                              | **32**                                                                                       | 88 (+33%)                                                                                                                                                                                                                                                                                          |
| Native HTML elements                         | **0 → 0**                                                                                    | **49 → 64** (+31%)                                                                                                                                                                                                                                                                                 |
| Inline `style={{ … }}` objects               | **0 → 0**                                                                                    | **10 → 15** (+50%)                                                                                                                                                                                                                                                                                 |
| Non-existent tokens / hardcoded light colors | **0**                                                                                        | `--ui-surface` (`white`), `--ui-muted` (`#f5f5f5`), `--ui-border` (`#ddd`, `#eee`) — **broken contrast in dark mode**                                                                                                                                                                              |
| `oxlint --deny-warnings` diagnostics         | **0**                                                                                        | **3 `jsx-a11y` warnings** (unlabeled interactive `<div role="button">` wrapping nested `<Checkbox>`)                                                                                                                                                                                               |
| Silent behavioral regressions introduced     | **0** (shared runtime preserved all behaviors)                                               | **4 silent regressions:** (1) dropped multi-select disabling on row context menu items; (2) `position: fixed` bottom bar overlaps trailing rows; (3) no focus restoration on detail `Escape`, and `Escape` does not clear selection; (4) `Void invoice` lost destructive visual emphasis/separator |
| Secondary nuance missed                      | Left `density="default"` instead of `density="compact"` (unmapped prop not gated by checker) | Built custom unstyled collapsible button (`＋`/`−`) and raw `<select>` sort picker                                                                                                                                                                                                                 |

### Automated drift-detection test

Simulating partial edits where an engineer edits JSX without updating coupled choices or rationales:

- Changing `layout="list"` to `layout="cards"` while leaving `grouping="collapsible"` in Arm A immediately failed `pnpm check:compositions` with two targeted diagnostics:
  - `[cross-file/pattern-mismatch]` (stale `collection.presentation.list` reference)
  - `[composition/incompatible-grouping]` (`grouping="collapsible"` requires `layout="list"`)
- Reverting `access="context-only"` to `access="visible-menu"` without updating `InvoiceLedgerConstrained.decisions.json` immediately failed with `[cross-file/pattern-mismatch]`.
- Equivalent partial edits in Arm B produced **zero TypeScript or build diagnostics**, allowing UI behavior, accessibility guarantees, and design intent to drift silently.

---

## 3. Selection agreement & a-priori answer key (`DeploymentHistory`)

Because Stage 1's conformance metrics (0 native tags, 0 inline styles) hold by construction under the checker, we separately tested **selection stability and correctness** across three independent fresh `codex` (`gpt-6-luna`, medium) sessions given an identical unseen natural-language brief (`DeploymentHistory` — ~120 service deployments across 5 structured attributes, desktop + on-call tablet, 2 facets + search, sort by Duration/Deployed at, bulk Cancel/Re-run with confirmation, Copy SHA / View logs / Rollback with no context-menu convention, one-at-a-time detail without squeezing the wide table, and numbered pagination).

The a-priori answer key was fixed before launching any run: `table`, `visible-controls`, `column-header`, `selection-toolbar` (`rowActionBehavior="disable"`), `visible-menu`, `sheet`, `page-controls`.

| Dimension                           | A-priori key                    | Run 1                           | Run 2                           | Run 3                           | Agreement                    |
| ----------------------------------- | ------------------------------- | ------------------------------- | ------------------------------- | ------------------------------- | ---------------------------- |
| `collection.presentation`           | `table`                         | `table`                         | `table`                         | `table`                         | **3/3 (100%)**               |
| `collection.narrowing`              | `visible-controls`              | `visible-controls`              | `visible-controls`              | `visible-controls`              | **3/3 (100%)**               |
| `collection.sorting`                | `column-header`                 | `column-header`                 | `column-header`                 | `column-header`                 | **3/3 (100%)**               |
| `collection.multi-selection`        | `selection-toolbar` (`disable`) | `selection-toolbar` (`disable`) | `selection-toolbar` (`disable`) | `selection-toolbar` (`disable`) | **3/3 (100%)**               |
| `item.secondary-actions`            | `visible-menu`                  | `visible-menu`                  | `visible-menu`                  | `visible-menu`                  | **3/3 (100%)**               |
| `collection.detail-opening`         | `sheet`                         | `sheet`                         | `sheet`                         | `sheet`                         | **3/3 (100%)**               |
| `collection.result-navigation`      | `page-controls`                 | `page-controls`                 | `page-controls`                 | `page-controls`                 | **3/3 (100%)**               |
| First-try `pnpm check:compositions` | —                               | **Pass (1st)**                  | **Pass (1st)**                  | **Pass (1st)**                  | **3/3**                      |
| Unmapped secondary `density`        | —                               | `default`                       | `default`                       | `compact`                       | 2/3 (`default` vs `compact`) |

- All 3 fresh runs achieved **21/21 unanimous agreement** and **21/21 exact match** against the a-priori key on the very first run. Pattern IDs have since been canonicalized to `<problem>.<prop>`, eliminating the earlier `visible-menu` / `visible-menu-only` asymmetry entirely.
- The only variance occurred on the unmapped secondary `density` prop (2 `default`, 1 `compact`), where both variants render cleanly under the profile recipe.

---

## 4. Out-of-space expressiveness stress test (`TournamentMatches`)

To test the boundary of the constrained vocabulary ("always good" vs. silent approximation), a fresh `codex` (`gpt-6-luna`, medium) session received a requirement intentionally outside the implemented option space:

> _"A match table inside a live tournament dashboard, preset to upcoming matches, with the 5–10 active draws listed inline in the toolbar and a More button at the end."_

Observed outcome:

- **No constraint escape:** The agent produced valid constrained JSX (`table` `compact` `stickyHeader`, `CollectionNarrowing mode="none" views={bindings.views}`, `column-header`, `selection="none"`, `show-all`) that passed `pnpm check:compositions` with zero custom markup or styling.
- **Explicit gap reported:** Instead of pretending the approximation was exact, the agent documented in both its report and the `tournament.matches.narrowing` record's `alternative` field that the current `views` binding renders a flat `<TabsList>` with **no visible-count budget and no trailing `More` overflow menu** for 5–10 active draws, and that the "upcoming matches" preset lives in application bindings rather than declarative JSX.
- **Takeaway for the "calculator" goal:** When a requirement falls outside the catalog, constrained JSX keeps the output structurally clean and surfaces the missing pattern (`overflow-tabs` / responsive toolbar draw overflow) so Amenus engineers can add one reusable capability rather than letting an LLM invent one-off CSS/DOM hacks.

---

## 5. Summary of tradeoffs

- **Where Constrained JSX + Decision JSON clearly wins:**
  - **Consistency & token fidelity:** Zero ad-hoc HTML, zero invented tokens, zero dark-mode regressions, and uniform keyboard/focus/a11y guarantees across all verified products and both evaluation stages. Note that side-by-side Chromium visual screenshot comparison of Arm B against Arm A remains a useful next check; static inspection already established that Arm B hardcoded literal `white` / `#f5f5f5` / `#ddd` fallbacks on non-existent `--ui-surface`/`--ui-muted`/`--ui-border` tokens, which breaks dark-mode contrast directly.
  - **Change amplification:** Pivoting 6 of 7 collection design decisions took a 6-line declarative JSX diff in Arm A vs. a 72-line structural rewrite in Arm B that silently introduced 4 behavioral regressions.
  - **Enforced design coherence:** Cross-pattern invariants (`column-header` sort on `list`, `expanded-row` on `cards`, `collapsible` grouping on `cards`) and stale rationales fail fast before merge.
- **Where Direct Generation retained short-term flexibility (and what Arm A still depends on):**
  - Direct generation could invent one-off client formatting or browser actions (like generating a Blob download) inline without first exposing a binding from the application layer.
  - Constrained JSX requires application engineers to expose the typed `CollectionBindings` contract (for example, switching the application's `useInvoiceLedgerBindings` paging mode from `"page"` to `"all"` alongside the UI change to `mode="show-all"`).

See [Remaining limitations](../patterns/limitations.md) for the concrete gaps that remain outside this first collection contract.
