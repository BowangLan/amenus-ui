# Where should people change the sort order?

**Problem** `collection.sorting` · **Status** Implemented constrained JSX pattern.

## Scope and inherited context

Users reorder a collection to surface highest-priority items, newest activity, or extreme numeric values. The right placement for sort controls depends directly on the [presentation layout](collection-presentation.md): tables already have persistent column headers, whereas compact lists and card grids do not.

## Context to inspect

- **Presentation layout:** Is the collection rendered as a `table`, a `list`, or `cards`? Column-header sorting is only possible on a `table`.
- **Sortable field alignment:** Do users sort by columns already displayed in the table, or by hidden/compound criteria (such as "Recently updated", "Relevance", or "Most commented") that have no column header?
- **Horizontal header space:** Are table column headers already tight, or can sortable headers accommodate a sort indicator without clipping labels?
- **Meaningful natural order:** Does the domain already impose a fixed order that must not be arbitrarily scrambled (for example, a strict priority queue or chronological audit feed)?

## Default

The default follows the chosen [presentation](collection-presentation.md):

- Under `layout="table"`: start with `column-header` (`collection.sorting.column-header`). Displace with `separate-control` only when sorting by non-column or compound criteria (such as relevance), or `none` when order is fixed.
- Under `layout="list"` or `layout="cards"`: start with `separate-control` (`collection.sorting.separate-control`). Displace with `none` when order is fixed by the workflow or queue position.

## Approaches

| Approach         | Pattern ID                            | Interaction and structure                                                                                                                    | When to use it                                                                                                                       | What can go wrong                                                                                                                                       |
| ---------------- | ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Column header    | `collection.sorting.column-header`    | Clickable buttons inside sortable table `<th>` headers with `aria-sort` and directional arrow icon cycling ascending → descending → default. | `table` layouts where sortable attributes are visible columns (Carbon data tables, Transfer monitor).                                | Impossible on `list` or `cards`; cannot sort by attributes omitted from the visible columns; tight headers can wrap awkwardly if icons aren't budgeted. |
| Separate control | `collection.sorting.separate-control` | Explicit sort field `Select` plus ascending/descending direction toggle button inside `CollectionToolbar`.                                   | `list` and `cards` layouts (Transfer list, GitHub issue list, Linear display menu), or tables needing compound/non-column sort keys. | Takes a slot in the toolbar; duplicates affordance if combined with column-header sorting on the same fields.                                           |
| No sorting       | `collection.sorting.none`             | No sort UI rendered; items stay in the application's supplied order.                                                                         | Strict chronological timelines, manually ordered queues, or tiny fixed collections.                                                  | Users cannot quickly surface extremes (largest, oldest, highest priority) as the collection grows.                                                      |

## Decision record

```tsx
<CollectionToolbar>
  <CollectionSort decisionId="transfers.sort" placement="column-header" sort={bindings.sort} />
</CollectionToolbar>
```

```json
[
  {
    "id": "transfers.sort",
    "problem": "collection.sorting",
    "context": [
      "Transfer monitor uses an aligned table with Name, Size, Progress, Speed, and Ratio columns",
      "Every sortable criterion corresponds directly to a visible table column",
      "Toolbar space is reserved for queue commands and search"
    ],
    "references": ["collection.sorting.column-header", "principle.discoverability"],
    "reason": "Placing sort triggers in the table column headers matches user expectations for tabular metrics and avoids taking toolbar space.",
    "alternative": "Switch to collection.sorting.separate-control if the presentation changes to list or cards, or if non-column sort keys like 'Added date' are needed."
  }
]
```

## Executable contract

Registered export: `CollectionSort` inside `CollectionToolbar` (or directly inside `CollectionView` when no toolbar is rendered) from `@amenus/ui/patterns/collection`.

| JSX `placement` prop | Pattern ID                            | Layout compatibility                                      | Behavior owned by Amenus                                                                                                                   |
| -------------------- | ------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `"column-header"`    | `collection.sorting.column-header`    | `layout="table"` only (checker rejects `list` or `cards`) | Renders no toolbar control; enables interactive sort buttons with `aria-sort` and chevron indicators inside sortable `TableHead` cells.    |
| `"separate-control"` | `collection.sorting.separate-control` | `table`, `list`, `cards`                                  | Renders a labeled `Select` for sort field plus an icon direction toggle (`aria-label` announcing ascending/descending) inside the toolbar. |
| `"none"`             | `collection.sorting.none`             | `table`, `list`, `cards`                                  | Renders no sort controls and disables header sort triggers.                                                                                |

Allowed props on `CollectionSort`: `decisionId`, `placement`, `sort`. (`sort` is required when `placement` is `"column-header"` or `"separate-control"`, and forbidden when `placement="none"`.)

## Verification

1. In `column-header`, activate a sortable column via mouse and keyboard (`Enter`/`Space`); verify `aria-sort` updates from none → `ascending` → `descending` → none and only the active column shows a persistent sort icon.
2. In `separate-control`, change sort key and toggle direction; verify items reorder and the direction button updates its accessible name.
3. Confirm `pnpm check:compositions` rejects `placement="column-header"` when paired with `CollectionPresentation layout="list"` or `layout="cards"`.

## Sources and limits

- [Carbon · Data table sorting](https://www.carbondesignsystem.com/building-blocks/core/components/data-table/guidelines) places three-state sorting directly in table column headers and shows a persistent indicator only on the active column.
- [GitHub · Sorting issues](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/filtering-and-searching-issues-and-pull-requests) uses a separate Sort control in the list header because issues render as a compact list rather than a multi-column table.
- Local Amenus evidence: [Transfer monitor](../../packages/ui/src/blocks/data-table/monitor.tsx) (column headers) and [Transfer list](../../packages/ui/src/blocks/transfer-list/default.tsx) (separate toolbar Select).
- Current limit: multi-column secondary sort (Shift-click secondary tie-breaker column) is not yet modeled in the constrained sort binding.
- When nothing fits: choose the nearest supported approach and record a `"gap"` string on its decision record describing the unmet requirement (see [Pattern index](README.md#when-no-approach-fits-recording-a-gap)).
