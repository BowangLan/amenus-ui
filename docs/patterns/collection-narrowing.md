# How should people narrow a collection?

**Problem** `collection.narrowing` · **Status** Implemented constrained JSX pattern.

## Scope and inherited context

When a collection grows beyond a quick glance, users narrow it using free-text search, view tabs, structured facets (status, category, owner, priority), or a query language. Narrowing controls live inside `CollectionToolbar` directly above `CollectionPresentation` so active constraints remain visible alongside the filtered results.

If `CollectionSelection` uses `selection-toolbar`, active multi-selection temporarily takes focus above the collection while preserving the user's current search and filter state underneath.

## Context to inspect

- **Number of filter facets:** Are there 1–3 high-frequency facets users toggle constantly, or 4+ occasional facets that would crowd the toolbar?
- **Query complexity and audience:** Do power users combine multiple attributes, exclusions, or shareable filter strings (e.g., `status:open priority:high`), or do general users expect labeled dropdowns?
- **Available toolbar width:** Must narrowing coexist with sort controls, view tabs, and primary actions in a narrow card or split panel?
- **Collection size:** Are there fewer than ~10 fixed items where narrowing controls add clutter without helping?
- **Saved or preset views:** Are there top-level slices or draws (such as All / Active / Backlog, or 5–10 active draws/views) that pair with finer filtering? Supply them through `views={bindings.views}` with the initial preset in `views.active`; `CollectionNarrowing` automatically keeps as many views inline as fit the toolbar width and collapses overflow views into a trailing `More` dropdown menu (built-in responsive behavior, no separate decision record).

## Default

Start with `visible-controls` (`collection.narrowing.visible-controls`) when the collection has a search input and 1–3 frequently changed facets that fit cleanly in one toolbar row.

Displace `visible-controls` with `filter-menu` when there are 4+ facets, when container width is tight, or when filtering is secondary to scanning (for example, a notifications feed or issue list). Displace both with `structured-query` when power users filter across many attributes and benefit from typing `field:value` tokens. Use `search-only` when text lookup alone covers the workflow, and `none` for small fixed sets.

## Approaches

| Approach         | Pattern ID                              | Interaction and structure                                                                                                                                                    | When to use it                                                                                                        | What can go wrong                                                                                                |
| ---------------- | --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Visible controls | `collection.narrowing.visible-controls` | Search input paired with always-visible select pickers for each facet and a clear button when filters are active.                                                            | 1–3 high-frequency facets (category, status, plan) where current values must be visible at a glance.                  | 4+ inline pickers wrap into tall multi-row toolbars and crowd out the collection on narrow screens.              |
| Filter menu      | `collection.narrowing.filter-menu`      | Search input (optional) paired with a single Filter dropdown button containing radio/checkbox facet groups, an active-count badge, and active filter chips or clear control. | 4+ facets, compact headers, or workflows where users filter intermittently (Notifications, Linear, Transfer toolbar). | Adds one click to see available facets; active filters can be forgotten if no count badge or reset cue is shown. |
| Structured query | `collection.narrowing.structured-query` | Single search field supporting `key:value` tokens alongside clickable quick-filter token chips and syntax hint.                                                              | Power-user issue trackers, logs, and engineering catalogs (GitHub issues) with many filterable attributes.            | Occasional users may not discover valid keys unless token chips or examples are visible.                         |
| Search only      | `collection.narrowing.search-only`      | Free-text search input with clearable query and no facet menus.                                                                                                              | Moderate collections searched primarily by name, ID, or email without categorical facets.                             | Forces users to guess text strings when they really want all items in a given status.                            |
| No narrowing     | `collection.narrowing.none`             | No search or filter controls rendered.                                                                                                                                       | Small bounded lists (typically under 10–15 items) where every row is immediately visible.                             | Becomes unusable if the collection grows unexpectedly.                                                           |

## Decision record

```tsx
<CollectionToolbar>
  <CollectionNarrowing
    decisionId="tickets.narrowing"
    mode="filter-menu"
    search={bindings.search}
    filters={bindings.filters}
    views={bindings.views}
  />
</CollectionToolbar>
```

```json
[
  {
    "id": "tickets.narrowing",
    "problem": "collection.narrowing",
    "context": [
      "Support triage exposes four facets: status, priority, channel, and assignee",
      "Toolbar also hosts view tabs and a sort control inside a split workspace",
      "Agents need to see when filters are active and clear them in one click"
    ],
    "references": ["collection.narrowing.filter-menu", "principle.progressive-disclosure"],
    "reason": "Grouping four facets into a single Filter menu with an active count badge keeps the toolbar on one row while preserving immediate text search.",
    "alternative": "Promote status or priority to collection.narrowing.visible-controls if analytics show agents toggle them on every session."
  }
]
```

## Executable contract

Registered export: `CollectionNarrowing` inside `CollectionToolbar` from `@amenus/ui/patterns/collection`.

| JSX `mode` prop      | Pattern ID                              | Required bindings                      | Behavior owned by Amenus                                                                                                                                                                     |
| -------------------- | --------------------------------------- | -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `"visible-controls"` | `collection.narrowing.visible-controls` | `filters` (optional `search`, `views`) | Renders optional `Tabs` views, `InputGroup` search, inline `Select` pickers per facet, and a Clear button when any filter is active.                                                         |
| `"filter-menu"`      | `collection.narrowing.filter-menu`      | `filters` (optional `search`, `views`) | Renders optional `Tabs` views, optional `InputGroup` search, a single `DropdownMenu` trigger with active filter count `Badge`, radio/checkbox facet groups, and a Clear filters item/action. |
| `"structured-query"` | `collection.narrowing.structured-query` | `search` (optional `filters`, `views`) | Renders `InputGroup` structured query input with keyboard shortcut hint, clickable facet token pills derived from `filters`, and Clear button.                                               |
| `"search-only"`      | `collection.narrowing.search-only`      | `search` (optional `views`)            | Renders optional `Tabs` views and `InputGroup` search without facet controls.                                                                                                                |
| `"none"`             | `collection.narrowing.none`             | none (optional `views`)                | Renders optional `Tabs` views only; omits search and filter chrome.                                                                                                                          |

Allowed props on `CollectionNarrowing`: `decisionId`, `mode`, `search`, `filters`, `views`.

### Built-in responsive view overflow (`views`)

When `views={bindings.views}` is provided, `CollectionNarrowing` automatically measures the available toolbar width:

- When all view options fit inline, they render as a standard `Tabs` strip with no overflow chrome.
- When view options exceed the available width (for example, 5–10 active draws, saved views, or boards), the leading tabs stay inline and remaining views collapse into a trailing **`More`** `DropdownMenu` with radio selection and an overflow count badge.
- Selecting an overflowed view keeps the inline tab order spatially stable (`principle.spatial-stability`) and highlights the `More` trigger with the active view label (`More · <label>`).
- Default or preset view selection (such as opening directly on an "Upcoming" view) is supplied by the application binding (`views.active`), not hardcoded in JSX.

This overflow behavior is built into `CollectionNarrowing` under Rule 2 (there is no competing UX reason to clip or wrap overflow tabs awkwardly), so it requires no separate pattern ID or decision record.

## Verification

1. Apply a text search plus one or more facet filters; confirm the collection updates and displays the filtered empty state with a recovery action when zero items match.
2. In `filter-menu`, open the menu by keyboard, toggle a facet, confirm the active count badge updates, and clear all filters.
3. In `structured-query`, type `status:open` and also click a suggested token chip; confirm both update the query and filter results consistently.
4. Inspect `visible-controls` and `filter-menu` at 375px and 1440px to verify controls wrap cleanly without horizontal overflow.

## Sources and limits

- [Linear · Filters & custom views](https://linear.app/docs/filters) keeps the toolbar uncluttered with a compact Filter menu, active filter pills, and view tabs that keep overflow views reachable without wrapping the toolbar.
- [Notion · Database views](https://www.notion.com/help/views-filters-and-sorts) displays inline view tabs across the top of a database and collapses extra views into a trailing overflow picker when space is constrained.
- [GitHub · Filtering issues & project views](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/filtering-and-searching-issues-and-pull-requests) combines a structured `key:value` query bar with view tabs and overflow menus.
- [Carbon · Data table toolbar](https://www.carbondesignsystem.com/building-blocks/core/components/data-table/guidelines) places search and filtering in the toolbar directly above the table.
- Local Amenus evidence: [Transfer action bar](../../packages/ui/src/blocks/toolbar/action-bar.tsx), [Transfer list](../../packages/ui/src/blocks/transfer-list/default.tsx), [Notifications](../../packages/ui/src/blocks/notifications/default.tsx), and [Linear recreation](../../apps/studio/src/recreations/linear/linear-recreation.tsx).
- Current limit: nested boolean filter builders (`(A AND B) OR (C AND NOT D)`) are outside the first constrained contract; `structured-query` supports space-separated `key:value` clauses and free-text terms.
- When nothing fits: choose the nearest supported approach and record a `"gap"` string on its decision record describing the unmet requirement (see [Pattern index](README.md#when-no-approach-fits-recording-a-gap)).
