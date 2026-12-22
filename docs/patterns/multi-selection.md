# What changes when several items are selected?

**Problem** `collection.multi-selection` · **Status** Implemented constrained JSX pattern.

## Scope and inherited context

When users can select multiple items in a collection, the interface must answer three coupled questions:

1. How do users see how many items are selected and clear or expand selection?
2. Where do batch commands (Archive, Assign, Export, Delete) appear, and how are destructive actions separated?
3. What happens to individual [row actions](secondary-actions.md) while multi-selection is active so users do not accidentally act on one row when they meant all selected rows?

## Context to inspect

- **Batch workflow frequency:** Do users routinely apply bulk commands (archive, change status, tag, export, delete) to multiple items, or do they only act on one item at a time?
- **Toolbar continuity:** When items are selected, should batch actions replace the collection toolbar (Carbon batch action bar) to focus attention, or float as a compact contextual bar so search/filters remain visible?
- **Selection-without-batch-commands:** Does the collection only collect a selection (e.g., showing "2 of 42 selected" for an external submit step or picker) without in-collection batch buttons?
- **Destructive risk:** Are bulk delete/revoke actions irreversible, requiring clear item-count labels and visual separation?

## Default

Start with `none` (`collection.multi-selection.none`) unless the product requirements explicitly include batch operations or multi-item picking. Unnecessary checkboxes add visual noise and a leading column on every row.

When batch operations ARE required, start with `selection-toolbar` (`collection.multi-selection.selection-toolbar`) for tables and structured admin consoles (Carbon pattern), and `contextual-commands` (`collection.multi-selection.contextual-commands`) for high-velocity keyboard-driven lists where keeping the top toolbar stationary matters (Linear pattern). Use `selection-summary` when selection exists solely to track or report chosen items without inline batch commands.

## Approaches

| Approach            | Pattern ID                                       | Interaction and structure                                                                                                                                                                        | When to use it                                                                                                                   | What can go wrong                                                                                                                                        |
| ------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Selection toolbar   | `collection.multi-selection.selection-toolbar`   | Dedicated batch action bar rendered above the collection (taking focus when ≥1 item is selected) showing exact count, Select all / Clear, and batch command buttons with destructive separation. | Tables and operational consoles with explicit batch operations (Customer directory, Invoices, User management).                  | Replacing or shifting the top bar can hide active filter state if the user wants to refine filters mid-selection.                                        |
| Contextual commands | `collection.multi-selection.contextual-commands` | Compact docked contextual command bar at the bottom of the collection appearing when ≥1 item is selected, with count, batch commands, and `Esc` clear hint.                                      | Dense triage lists (Linear issues, Support queues) where users keep top filters/tabs visible while batch-triage selecting items. | Can overlap the last row if the container does not reserve layout flow (Amenus renders it in layout flow or sticky bottom strip without obscuring rows). |
| Selection summary   | `collection.multi-selection.selection-summary`   | Checkboxes plus a non-intrusive selected count readout (`N of M selected`) and Clear button without batch command buttons.                                                                       | Selection pickers, export-scope selectors, or read-only multi-select summaries.                                                  | Users expect action buttons if checkboxes look prominent and no outer submit action explains what selection does.                                        |
| No multi-selection  | `collection.multi-selection.none`                | No selection checkboxes or batch bar; clicking a row opens or highlights only that single item.                                                                                                  | Read-only lists, single-item monitors, or workflows with no bulk operations.                                                     | Forces tedious repetitive single-row actions if bulk workflows emerge later.                                                                             |

### Coordinating row actions during multi-selection

`CollectionSelection` supports `rowActionBehavior`:

- `"disable"` (default when batch commands are active): disables individual row action triggers while ≥2 items are selected so users cannot confuse single-row and batch targets.
- `"hide"`: hides individual row action triggers while ≥2 items are selected to reduce visual noise during bulk selection.
- `"keep"`: keeps individual row actions interactive during multi-selection (useful when batch commands do not overlap with row actions).

## Decision record

```tsx
<CollectionSelection
  decisionId="customers.selection"
  mode="selection-toolbar"
  selection={bindings.selection}
  commands={bindings.batchCommands}
  rowActionBehavior="disable"
/>
```

```json
[
  {
    "id": "customers.selection",
    "problem": "collection.multi-selection",
    "context": [
      "Account managers export or pause multiple customer accounts in one action",
      "Pause and Delete are high-impact actions that must clearly display how many accounts are selected"
    ],
    "references": ["collection.multi-selection.selection-toolbar", "principle.reversible-safety"],
    "reason": "A dedicated selection toolbar surfaces the exact selected count alongside batch Export and Pause commands and disables single-row menus during multi-select to prevent target confusion.",
    "alternative": "Switch to collection.multi-selection.contextual-commands if operators need to keep top filter controls visible while selecting across filtered slices."
  }
]
```

## Executable contract

Registered export: `CollectionSelection` inside `CollectionView` from `@amenus/ui/patterns/collection`.

| JSX `mode` prop         | Pattern ID                                       | Required bindings                | Behavior owned by Amenus                                                                                                                                                                                                                                           |
| ----------------------- | ------------------------------------------------ | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `"selection-toolbar"`   | `collection.multi-selection.selection-toolbar`   | `selection`, `commands`          | Enables row checkboxes and header indeterminate Select-all; renders a prominent batch bar above the collection when `selectedIds.length > 0` with count, Clear, and batch buttons (plus destructive confirmation via `AlertDialog` when a command sets `confirm`). |
| `"contextual-commands"` | `collection.multi-selection.contextual-commands` | `selection`, `commands`          | Enables row checkboxes; renders a sticky/docked contextual action strip at the bottom of the collection when `selectedIds.length > 0`, with `Esc` keyboard clear support and destructive confirmation.                                                             |
| `"selection-summary"`   | `collection.multi-selection.selection-summary`   | `selection` (forbids `commands`) | Enables row checkboxes and renders a quiet count summary + Clear button when items are selected.                                                                                                                                                                   |
| `"none"`                | `collection.multi-selection.none`                | none (forbids `commands`)        | Disables multi-selection checkboxes and batch bars.                                                                                                                                                                                                                |

Allowed props on `CollectionSelection`: `decisionId`, `mode`, `selection`, `commands`, `rowActionBehavior`.

## Verification

1. Select one row, then two rows, then use header Select-all (verify indeterminate state on partial selection and checked state on full selection).
2. Confirm batch commands pass all selected IDs to the handler and destructive commands with `confirm` prompt before execution.
3. Verify `rowActionBehavior="disable"` disables per-row triggers when 2+ rows are selected and re-enables them when selection clears.
4. Press `Escape` or activate Clear in `contextual-commands` and `selection-toolbar`; confirm selection empties and focus stays predictable.

## Sources and limits

- [Carbon · Batch actions](https://www.carbondesignsystem.com/building-blocks/core/components/data-table/guidelines) replaces the table toolbar with a batch action bar showing selected count, bulk commands, and Cancel.
- [Linear · Selecting issues](https://linear.app/docs/creating-issues#select-issues) surfaces contextual batch commands and keyboard shortcuts while keeping filters visible.
- Local Amenus evidence: [Customer table](../../packages/ui/src/blocks/data-table/default.tsx) (checkboxes, indeterminate header, selected count).
- Current limit: "select all across all server pages" (beyond loaded/visible items) requires application-provided `totalCount` and explicit batch command handling; Amenus surfaces the count reported by `selection.selectedIds.length`.
- When nothing fits: choose the nearest supported approach and record a `"gap"` string on its decision record describing the unmet requirement (see [Pattern index](README.md#when-no-approach-fits-recording-a-gap)).
