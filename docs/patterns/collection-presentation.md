# How should people compare many items?

**Problem** `collection.presentation` · **Status** Implemented constrained JSX pattern.

## Scope and inherited context

Every collection interface renders a set of homogeneous or semi-structured items—customers, issues, transfers, tickets, deployments, or assets. Before configuring filtering, sorting, selection, or detail views, the author must decide how each item is laid out relative to its siblings so users can scan, compare, and act efficiently.

This decision directly constrains downstream choices:

- `table` unlocks [column-header sorting](collection-sorting.md) and tabular numeric comparison across many fields.
- `list` supports collapsible groups (such as status lanes) and compact scanning without horizontal scrolling.
- `cards` gives media, descriptions, or irregular metadata breathing room, but precludes [column-header sorting](collection-sorting.md) and [expanded-row details](detail-opening.md).

## Context to inspect

- **Comparison task:** Do users compare multiple structured attributes vertically across rows (amounts, counts, dates, statuses), or scan titles and a few cues to pick an item?
- **Field count and data shape:** How many attributes must be visible at rest? Are values uniform short fields, or heterogeneous paragraphs, thumbnails, and badges?
- **Viewport and container width:** Must the collection work comfortably at mobile widths (375px) or inside a narrow split pane without awkward horizontal scrolling?
- **Grouping need:** Do items naturally partition into named sections (for example, Backlog, Todo, In Progress) that users collapse and scan by group?
- **Scanning volume and frequency:** Is this a dense operational workspace checked dozens of times a day, or a visual catalog browsed occasionally?

## Default

Start with `table` (`collection.presentation.table`) when items share three or more structured attributes—especially numbers, dates, or statuses—that users compare across rows on desktop or wide containers.

Displace `table` with `list` when rapid vertical scanning of titles matters more than column-by-column numeric alignment, when items are grouped into collapsible sections, or when narrow viewports must avoid horizontal scrolling. Displace both with `cards` when visual previews, multi-line descriptions, or independent summary blocks matter more than row-by-row comparison.

## Approaches

| Approach      | Pattern ID                      | Interaction and structure                                                                                                               | When to use it                                                                                                       | What can go wrong                                                                                         |
| ------------- | ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Aligned table | `collection.presentation.table` | Fixed header row with aligned columns, row headers, right-aligned tabular numbers, optional sticky header and compact density.          | Multi-attribute comparison across structured records (customers, transfers, invoices, deployments).                  | Wide column sets cause horizontal scrolling on narrow viewports; multi-line prose breaks scanning rhythm. |
| Compact list  | `collection.presentation.list`  | Stacked interactive rows with primary title, optional subtitle/avatar/icon, compact trailing metadata, and optional collapsible groups. | High-frequency triage, issue trackers, queues, inbox feeds, and grouped views that adapt cleanly to narrow widths.   | Hard to compare 4+ numeric columns vertically without explicit headers.                                   |
| Card grid     | `collection.presentation.cards` | Responsive container-query grid where each card carries a title, optional subtitle/status, structured metrics/fields, and actions.      | Visual catalogs, templates, workspaces, or heterogeneous items needing multi-line summaries and equal visual weight. | Wastes vertical space for dense operational queues; poor for exact cross-item numeric comparison.         |

### Secondary layout options

- `density`: `"default"` (standard row height for general browsing) or `"compact"` (tighter row height for high-volume operational monitors). Keep `"default"` unless scanning density is an explicit requirement.
- `grouping`: `"none"` (flat sequence) or `"collapsible"` (collapsible section headers with item counts; valid only with `layout="list"` and a `groups` binding).
- `stickyHeader`: `true` keeps table column headers visible inside a height-constrained container; valid only with `layout="table"`.

## Decision record

```tsx
<CollectionPresentation
  decisionId="customers.presentation"
  layout="table"
  density="default"
  items={bindings.items}
  fields={bindings.fields}
  empty={bindings.empty}
/>
```

```json
[
  {
    "id": "customers.presentation",
    "problem": "collection.presentation",
    "context": [
      "Billing operators compare plan, status, seat count, and monthly revenue across accounts",
      "Uniform structured fields across every customer record",
      "Primary usage on desktop viewports with occasional tablet review"
    ],
    "references": ["collection.presentation.table", "principle.proportional-density"],
    "reason": "An aligned table lets operators compare seat counts and monthly revenue vertically with tabular alignment and explicit column headers.",
    "alternative": "Switch to collection.presentation.list if narrow mobile scanning replaces multi-column financial comparison."
  }
]
```

## Executable contract

Registered export: `CollectionPresentation` (and optional child slots `RowActions`, `CollectionEmpty`, `CollectionField`) from `@amenus/ui/patterns/collection`.

| JSX `layout` prop | Pattern ID                      | Allowed options                                       | Behavior owned by Amenus                                                                                                                                                                                                                                                                                                                             |
| ----------------- | ------------------------------- | ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `"table"`         | `collection.presentation.table` | `density`, `headerBehavior`, `headerDecisionId`       | Renders `Table` with row headers, tabular numeric alignment, status badges, avatars, progress bars, selection checkboxes (when `CollectionSelection` is active), sortable headers (when `CollectionSort placement="column-header"`), expandable rows (when `CollectionDetail presentation="expanded-row"`), and local horizontal scroll containment. |
| `"list"`          | `collection.presentation.list`  | `density`, `grouping`, `groupingDecisionId`, `groups` | Renders `ItemGroup` and `Item` rows (or `Collapsible` sections when `grouping="collapsible"`), truncating long titles, aligning trailing metadata, and coordinating row selection, context menus, and expansion.                                                                                                                                     |
| `"cards"`         | `collection.presentation.cards` | `density`                                             | Renders a responsive container-query grid of `Card` items with header, status/badge metadata, structured key-value metrics, selection checkboxes, and detail/action triggers.                                                                                                                                                                        |

Allowed props on `CollectionPresentation`: `decisionId`, `layout`, `density`, `headerBehavior`, `headerDecisionId`, `grouping`, `groupingDecisionId`, `items`, `fields`, `groups`, `empty`. Forbidden: `className`, `style`, raw children outside allowed slots.

## Child use case: keeping column headers in view

**Problem** `table.header-behavior` · **Parent** `collection.presentation.table` · **Default** `scrolling` (`table.header-behavior.scrolling`)

This question exists only under `layout="table"`.

- **Default (`table.header-behavior.scrolling`, `headerBehavior="scrolling"` or omitted):** The table grows naturally with the page and headers scroll with the document. Avoids nested vertical scroll traps on paginated or short tables (for example, `CustomerDirectory`).
- **Departure (`table.header-behavior.sticky`, `headerBehavior="sticky"` with `headerDecisionId`):** Pins column headers inside a bounded scrollable table viewport (`max-height: 28rem; overflow-y: auto`) so numeric column labels stay visible while scanning tall unpaginated or live queues (for example, `TransferMonitor`).

## Child use case: list grouping

**Problem** `list.grouping` · **Parent** `collection.presentation.list` · **Default** `none` (`list.grouping.none`)

This question exists only under `layout="list"`.

- **Default (`list.grouping.none`, `grouping="none"` or omitted):** Renders a flat sequential list. Best for chronological feeds, notification logs, and unified priority queues (for example, `SupportInbox`).
- **Departure (`list.grouping.collapsible`, `grouping="collapsible"` with `groupingDecisionId` and `groups={bindings.groups}`):** Organizes items into collapsible workflow or category sections with item counts and keyboard-accessible disclosure triggers (for example, `IssueTriage`).

## Verification

1. Render with 0 items (unfiltered empty state) and 0 matching items after filtering (filtered empty state with clear-filters recovery).
2. Test long unbroken titles and 6+ columns in `table` at 1440px and 375px; confirm local horizontal scroll without page overflow.
3. Test `list` with `grouping="collapsible"` by collapsing and expanding a group via keyboard and pointer; confirm group counts match visible items.
4. Test `cards` at 1440px and 375px; confirm the container grid adapts cleanly without clipping badges or actions.
5. Confirm `pnpm check:compositions` rejects `headerBehavior="sticky"` on `list`/`cards` and `grouping="collapsible"` on `table`/`cards`.

## Sources and limits

- [Ant Design · Data List](https://ant.design/docs/spec/data-list/) distinguishes Table (emphasis on structured comparison), List (balanced scanning in vertical space), and Card List (visual presentation with equal weight).
- [Carbon · Data table guidelines](https://www.carbondesignsystem.com/building-blocks/core/components/data-table/guidelines) specifies aligned headers, numeric alignment, compact density, and local scroll behavior.
- Local Amenus evidence: [Customer table](../../packages/ui/src/blocks/data-table/default.tsx), [Transfer monitor](../../packages/ui/src/blocks/data-table/monitor.tsx), [Transfer list](../../packages/ui/src/blocks/transfer-list/default.tsx), and [Linear issue list](../../apps/studio/src/recreations/linear/linear-recreation.tsx).
- Current limit: custom per-cell interactive editors (such as inline property pickers directly inside a row) are not yet modeled as constrained field kinds; use detail panels or row commands for editing.
- When nothing fits: choose the nearest supported approach and record a `"gap"` string on its decision record describing the unmet requirement (see [Pattern index](README.md#when-no-approach-fits-recording-a-gap)).
