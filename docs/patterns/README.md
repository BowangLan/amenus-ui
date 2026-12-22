# Collection design pattern index

This index covers the seven design problems for collection management interfaces plus the shared [design principles](principles.md). Every guide below documents the underlying decision, compares approaches with real product evidence, and maps each implemented JSX choice to a stable pattern ID checked by `pnpm check:compositions`.

## Pattern guides

| Problem ID                     | Design question                                                          | Implemented approaches                                                                           | Published guidance & product examples                                                                                                                                                                                                                                            | Evidence in Amenus                                                                                                                                                                                                              |
| ------------------------------ | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `collection.presentation`      | [How should people compare many items?](collection-presentation.md)      | `table`, `list`, `cards`                                                                         | [Ant Design · list types](https://ant.design/docs/spec/data-list/) and [Carbon · data table](https://www.carbondesignsystem.com/building-blocks/core/components/data-table/guidelines)                                                                                           | [Customer table](../../packages/ui/src/blocks/data-table/default.tsx), [Transfer list](../../packages/ui/src/blocks/transfer-list/default.tsx), [Issue list](../../apps/studio/src/recreations/linear/linear-recreation.tsx)    |
| `collection.narrowing`         | [How should people narrow a collection?](collection-narrowing.md)        | `visible-controls`, `filter-menu`, `structured-query`, `search-only`, `none`                     | [Linear · filters](https://linear.app/docs/filters) and [GitHub · issue search](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/filtering-and-searching-issues-and-pull-requests)                                                                  | [Transfer action bar](../../packages/ui/src/blocks/toolbar/action-bar.tsx), [Notifications](../../packages/ui/src/blocks/notifications/default.tsx)                                                                             |
| `collection.sorting`           | [Where should people change the sort order?](collection-sorting.md)      | `column-header`, `separate-control`, `none`                                                      | [Carbon · table sorting](https://www.carbondesignsystem.com/building-blocks/core/components/data-table/guidelines) and [GitHub · sorting issues](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/filtering-and-searching-issues-and-pull-requests) | [Transfer monitor](../../packages/ui/src/blocks/data-table/monitor.tsx), [Transfer list](../../packages/ui/src/blocks/transfer-list/default.tsx)                                                                                |
| `item.secondary-actions`       | [How should people access one row’s actions?](secondary-actions.md)      | `visible-menu`, `button-and-context`, `context-only`, `direct-action`, `reveal-on-hover`, `none` | [Ant Design · contextual tools](https://ant.design/docs/spec/lightweight/) and [Linear · selecting issues](https://linear.app/docs/creating-issues#select-issues)                                                                                                                | [Issue row](../../apps/studio/src/recreations/linear/issue-view.tsx), [Customer table](../../packages/ui/src/blocks/data-table/default.tsx)                                                                                     |
| `collection.multi-selection`   | [What changes when several items are selected?](multi-selection.md)      | `selection-toolbar`, `contextual-commands`, `selection-summary`, `none`                          | [Carbon · batch actions](https://www.carbondesignsystem.com/building-blocks/core/components/data-table/guidelines) and [Linear · selection](https://linear.app/docs/creating-issues#select-issues)                                                                               | [Customer table](../../packages/ui/src/blocks/data-table/default.tsx)                                                                                                                                                           |
| `collection.detail-opening`    | [Where should item details open?](detail-opening.md)                     | `expanded-row`, `adjacent-inspector`, `detail-view`, `sheet`, `none`                             | [Carbon · expandable rows](https://www.carbondesignsystem.com/building-blocks/core/components/data-table/guidelines) and [Ant Design · navigation to details](https://ant.design/docs/spec/data-list/)                                                                           | [Docked inspector](../../packages/ui/src/blocks/detail-inspector/docked.tsx), [Inspector card](../../packages/ui/src/blocks/detail-inspector/card.tsx), [Issue detail](../../apps/studio/src/recreations/linear/issue-view.tsx) |
| `collection.result-navigation` | [How should people reach the rest of the results?](result-navigation.md) | `page-controls`, `load-more`, `show-all`                                                         | [Ant Design · paging](https://ant.design/docs/spec/data-list/) and [Carbon · pagination](https://www.carbondesignsystem.com/building-blocks/core/components/data-table/guidelines)                                                                                               | [Customer table](../../packages/ui/src/blocks/data-table/default.tsx)                                                                                                                                                           |

## Authoring a constrained collection page

A human or LLM authoring a collection interface works with three files (the context file is typically shared across views):

1. **`app.context.json` / `<Name>.context.json`** — Typed inherited context declaring `inputs` (`"pointer" | "keyboard" | "touch"`), `conventions` (`"context-menu" | "structured-query"`), and `containerRole` (`"full-page" | "embedded-panel" | "split-pane"`). A view context file can extend an app-level file via `"extends": "./app.context.json"` (fields merge; child wins).
2. **`<Name>.ui.tsx`** — A single exported React component accepting `{ bindings }` and returning one constrained JSX tree composed exclusively from `@amenus/ui/patterns/collection` (or `@amenus/ui/patterns/row-actions`). No native HTML tags, no `className`/`style`, no inline functions, no loops, and no unsupported components.
3. **`<Name>.decisions.json`** — A JSON array recording every site that **departs from its problem's default** (sites using the documented default need no `decisionId` and no record unless they record a `gap`). Each entry records `id`, `problem`, optional `parent` (an upstream record ID in the same file), site-specific `context[]`, `references[]` (including `<problem>.<prop>` plus any relevant [principles](principles.md)), `reason`, optional `alternative`, and optional `gap`.

### When no approach fits (recording a gap)

The composition vocabulary is **closed** and grows only by adding tested patterns to Amenus. When a product requirement does not cleanly fit any implemented approach:

1. Choose the **nearest supported approach** in `<Name>.ui.tsx` (never escape into native HTML tags, custom styling, or unsupported components).
2. Attach a `decisionId` on that slot (even if the nearest supported approach happens to be the problem's default) and add a concise `"gap"` string to its record in `<Name>.decisions.json` describing what requirement is unmet:

```json
{
  "id": "tournament.narrowing",
  "problem": "collection.narrowing",
  "context": [
    "Live tournament dashboard lists 5–10 active draws inline with a trailing More button"
  ],
  "references": ["collection.narrowing.visible-controls"],
  "reason": "Nearest supported narrowing mode; supplied views render as flat tabs without width-aware overflow.",
  "gap": "No narrowing approach lists 5–10 active draws inline with a trailing More overflow menu."
}
```

`pnpm check:compositions` lists every recorded `gap` and prints the total gap count without failing the check, so missing capabilities surface explicitly for the next [implementation loop](../implementation-loop.md).

### Catalog defaults & context eligibility

| Problem                        | Default (no record required) | Context eligibility rules                                                                                                                 |
| ------------------------------ | ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `collection.presentation`      | `table`                      | —                                                                                                                                         |
| `collection.narrowing`         | `visible-controls`           | —                                                                                                                                         |
| `collection.sorting`           | `column-header`              | —                                                                                                                                         |
| `item.secondary-actions`       | `visible-menu`               | `context-only` and `reveal-on-hover` rejected when `inputs` includes `"touch"`; `context-only` requires `"context-menu"` in `conventions` |
| `collection.multi-selection`   | `none`                       | —                                                                                                                                         |
| `collection.detail-opening`    | `sheet`                      | —                                                                                                                                         |
| `collection.result-navigation` | `page-controls`              | —                                                                                                                                         |

### Allowed full-page slot structure

```tsx
<CollectionView surface="card">
  {" "}
  {/* or "plain" */}
  <CollectionHeader
    title="..."
    description="..."
    primaryAction={bindings.primaryAction}
    secondaryActions={bindings.secondaryActions}
  />
  <CollectionToolbar>
    <CollectionNarrowing
      decisionId="..."
      mode="..."
      search={bindings.search}
      filters={bindings.filters}
      views={bindings.views}
    />
    <CollectionSort decisionId="..." placement="..." sort={bindings.sort} />
  </CollectionToolbar>
  <CollectionSelection
    decisionId="..."
    mode="..."
    selection={bindings.selection}
    commands={bindings.batchCommands}
    rowActionBehavior="disable"
  />
  <CollectionPresentation
    decisionId="..."
    layout="..."
    density="default"
    items={bindings.items}
    fields={bindings.fields}
    groups={bindings.groups}
    empty={bindings.empty}
  >
    <RowActions decisionId="..." access="..." commands={bindings.rowCommands} />
  </CollectionPresentation>
  <CollectionDetail decisionId="..." presentation="..." detail={bindings.detail} />
  <CollectionPagination decisionId="..." mode="..." pagination={bindings.pagination} />
</CollectionView>
```

### Cross-pattern invariants enforced by `pnpm check:compositions`

- `CollectionSort placement="column-header"` is valid only with `CollectionPresentation layout="table"`.
- `CollectionPresentation stickyHeader` is valid only with `layout="table"`.
- `CollectionPresentation grouping="collapsible"` is valid only with `layout="list"` and requires `groups={bindings.groups}`.
- `CollectionDetail presentation="expanded-row"` is valid only with `layout="table"` or `layout="list"` (invalid with `layout="cards"`).
- `CollectionSelection mode="selection-toolbar"` and `"contextual-commands"` require both `selection` and `commands`; `mode="selection-summary"` requires `selection` and forbids `commands`; `mode="none"` forbids `commands`.
- `CollectionNarrowing mode="visible-controls"` and `"filter-menu"` require `filters`; `mode="structured-query"` and `"search-only"` require `search`.
- `CollectionSort placement="column-header"` and `"separate-control"` require `sort`; `placement="none"` forbids `sort`.
- `CollectionDetail presentation !== "none"` requires `detail`; `presentation="none"` forbids `detail`.
- `CollectionPagination mode="page-controls"` and `"load-more"` require `pagination`.
- Every decision site that departs from its problem's default requires a unique literal `decisionId` paired 1-to-1 with an entry in `<Name>.decisions.json` whose `problem` matches the component and whose `references` include `<problem>.<prop>` (and do not cite a conflicting approach's pattern ID). Sites using the default need no `decisionId` and no record.
- Optional `parent` references on decision records must target an existing record in the same file with no cycles.
- Catalog eligibility rules are checked against the resolved `app.context.json` / `<Name>.context.json` context (for example, `context-only` and `reveal-on-hover` fail when `inputs` includes `"touch"`, and `context-only` fails when `conventions` omits `"context-menu"`).

## Evaluation and remaining limitations

- [Collection management evaluation](../evaluations/collection-management-eval.md) — Empirical results from independent fresh `codex` (`gpt-6-luna`, medium) sessions across five product contexts, head-to-head comparison against direct LLM generation, and subsequent requirement-change testing.
- [Remaining limitations](limitations.md) — Static check boundaries, binding coupling, and interaction patterns outside the first constrained contract.

## How to extend the index

Use the [implementation loop](../implementation-loop.md) and [pattern authoring workflow](../pattern-authoring.md) to gather evidence, propose a guide, implement and test the reusable pattern component, and register it in the catalog before allowing constrained JSX to select it.
