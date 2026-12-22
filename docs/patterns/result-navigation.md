# How should people reach the rest of the results?

**Problem** `collection.result-navigation` · **Status** Implemented constrained JSX pattern.

## Scope and inherited context

When a collection contains more items than fit comfortably in one initial render, users need a predictable way to see how many items exist and reach the rest. Result navigation sits in the footer region of `CollectionView` below `CollectionPresentation`.

This choice interacts with [grouping](collection-presentation.md) and [multi-selection](multi-selection.md):

- Grouped lists (such as collapsible status sections) generally work best with `show-all` or `load-more`, because splitting groups arbitrarily across fixed numeric pages breaks mental continuity.
- Multi-page tables using `page-controls` should make clear whether counts reflect the current page or the full matching collection.

## Context to inspect

- **Collection size and growth:** Is the total set small and bounded (e.g., under ~50 items), medium (50–500), or large/unbounded (thousands of records)?
- **Navigation goal:** Do users need to jump to a specific page, share/bookmark a page position, or know exact bounds (`Showing 21–40 of 420`), OR are they casually browsing chronologically/by relevance from the top?
- **Presentation and grouping:** Is the collection a grouped list or visual feed (`load-more` / `show-all`), or an indexed data table (`page-controls`)?
- **Page-size flexibility:** Do operators need to adjust rows per page (e.g., 10 / 25 / 50)?

## Default

Start with `page-controls` (`collection.result-navigation.page-controls`) for tables and large structured datasets (>25 items) where predictable location, range readouts, and jumping between pages matter.

Displace `page-controls` with `load-more` for card catalogs, activity feeds, and mobile-first browsing where users scan sequentially from the top and append more items in place. Displace both with `show-all` when the collection is bounded and small enough to scan in full (or when collapsible status grouping spans the full working set) so pagination chrome adds friction without helping.

## Approaches

| Approach      | Pattern ID                                   | Interaction and structure                                                                                                                                             | When to use it                                                                                                                                                       | What can go wrong                                                                                        |
| ------------- | -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Page controls | `collection.result-navigation.page-controls` | Range readout (`Showing 1–10 of 42`), optional rows-per-page selector, Previous/Next buttons, and numbered page links with active state.                              | Large tables, billing ledgers, customer directories, and audit logs where users jump across pages and rely on stable positions (Carbon, Ant Design, Customer table). | Feels heavyweight on small collections; splits grouped sections awkwardly across page boundaries.        |
| Load more     | `collection.result-navigation.load-more`     | Loaded count summary (`Showing 12 of 48 items`) plus an explicit Load more button appending the next slice in place (keeps footer reachable, unlike infinite scroll). | Card grids, media catalogs, notification/activity streams, and mobile browsing where users explore progressively from the top.                                       | Cannot jump directly to the end or to page 7; long accumulated lists lose spatial landmarks.             |
| Show all      | `collection.result-navigation.show-all`      | Compact total count readout (`14 items`) with no page buttons or Load more trigger.                                                                                   | Small bounded datasets (under ~50 items), live monitors of active queues, or grouped issue boards where all active items belong together.                            | Degrades scannability and rendering performance if the dataset grows into hundreds or thousands of rows. |

## Decision record

```tsx
<CollectionPagination
  decisionId="customers.pagination"
  mode="page-controls"
  pagination={bindings.pagination}
/>
```

```json
[
  {
    "id": "customers.pagination",
    "problem": "collection.result-navigation",
    "context": [
      "Directory manages hundreds of customer accounts in a structured table",
      "Account managers need a clear item range readout and deterministic navigation across pages"
    ],
    "references": ["collection.result-navigation.page-controls", "principle.discoverability"],
    "reason": "Numbered page controls with a range summary let operators track position and jump cleanly through large tabular datasets.",
    "alternative": "Switch to collection.result-navigation.show-all for small workspace directories under 25 accounts."
  }
]
```

## Executable contract

Registered export: `CollectionPagination` inside `CollectionView` from `@amenus/ui/patterns/collection`.

| JSX `mode` prop   | Pattern ID                                   | Required bindings     | Behavior owned by Amenus                                                                                                                                                                                              |
| ----------------- | -------------------------------------------- | --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `"page-controls"` | `collection.result-navigation.page-controls` | `pagination`          | Renders item range summary, optional page-size `Select`, and `Pagination` with Previous, numbered `PaginationLink` items (with ellipsis for long ranges), and Next buttons; disables boundary triggers appropriately. |
| `"load-more"`     | `collection.result-navigation.load-more`     | `pagination`          | Renders loaded vs. total count summary and a Load more `Button` (hidden/replaced with completion note once all items are loaded).                                                                                     |
| `"show-all"`      | `collection.result-navigation.show-all`      | optional `pagination` | Renders a quiet total count readout without paging controls. Pass `pagination={bindings.pagination}` to report `pagination.totalItems`, or omit it to count `items.length` directly.                                  |

Allowed props on `CollectionPagination`: `decisionId`, `mode`, `pagination`.

## Verification

1. In `page-controls`, navigate forward, backward, and directly to a page number via keyboard and pointer; confirm boundary buttons disable on page 1 and the last page, and narrow viewports collapse Previous/Next labels cleanly via `Pagination`.
2. In `load-more`, click Load more until all items are loaded; confirm focus stays stable and the button disappears once `hasMore` is false.
3. In `show-all`, verify the count updates accurately when filters narrow the collection.

## Sources and limits

- [Ant Design · Paging](https://ant.design/docs/spec/data-list/) defines pagination for structured browsing versus incremental loading for continuous feeds.
- [Carbon · Pagination](https://www.carbondesignsystem.com/building-blocks/core/components/data-table/guidelines) places pagination directly beneath the table container with item range and page-size controls.
- Local Amenus evidence: [Customer table](../../packages/ui/src/blocks/data-table/default.tsx) (footer pagination and summary).
- Current limit: automatic scroll-triggered infinite scrolling and virtualized 100k-row windowing are intentionally excluded from the first constrained contract; use `load-more` for explicit progressive loading and `page-controls` for large datasets.
- When nothing fits: choose the nearest supported approach and record a `"gap"` string on its decision record describing the unmet requirement (see [Pattern index](README.md#when-no-approach-fits-recording-a-gap)).
