# Where should item details open?

**Problem** `collection.detail-opening` · **Status** Implemented constrained JSX pattern.

## Scope and inherited context

When a collection item holds more information than fits cleanly in a row or card—descriptions, nested metadata, activity logs, logs/telemetry, or edit actions—the interface must decide where that detail opens.

This choice balances two competing goals: **context preservation** (keeping the surrounding collection visible so users can step rapidly through items) and **reading/editing space** (giving complex item content full width and depth).

It also depends on [presentation layout](collection-presentation.md): `expanded-row` embeds details directly below a row in `table` or `list`, and is invalid on `cards`.

## Context to inspect

- **Detail depth and complexity:** Is the detail a handful of fields or a short summary (fits inline or in a narrow inspector), or a rich document with long prose, comments, and multi-column properties (needs a full view or wide sheet)?
- **Sequential triage vs. deep focus:** Do users rapidly step through 10–30 items in a row while watching the queue (favoring `adjacent-inspector` or `expanded-row`), or open one item to spend several minutes reading and editing (favoring `detail-view`)?
- **Horizontal container width:** Does the workspace have enough width for a split master-detail pane on desktop, or is the collection already inside a narrow card/column?
- **Scroll & filter preservation:** Returning from a detail view must restore the user's scroll position, active filters, and keyboard focus.

## Default

Start with `sheet` (`collection.detail-opening.sheet`) for general collection pages where users inspect medium-depth details and want to preserve the underlying table or card layout without cramping columns.

Displace `sheet` with:

- `adjacent-inspector` when users rapidly step through many items side-by-side (monitoring queues, triage inboxes, transfer monitors) and need zero-modal switching.
- `expanded-row` when details are brief (2–6 supplementary fields or a short note) and comparing two items' details simultaneously in vertical context matters.
- `detail-view` when items are full documents with long descriptions, activity timelines, and rich properties that deserve the full workspace width (Linear issues, GitHub issues).
- `none` when every required attribute is already shown in the collection presentation.

### Choosing between `sheet` and `adjacent-inspector`

Both keep the collection's scroll and filter context intact, so decide by horizontal budget and switching rhythm:

- Choose **`sheet`** when the collection is a wide multi-column table (5+ columns) or users inspect one item at a time and **must not cramp the table** into a narrow split pane.
- Choose **`adjacent-inspector`** when users rapidly step through many items sequentially (clicking row after row without closing an overlay) and the collection fits comfortably beside an inspector column.

## Approaches

| Approach             | Pattern ID                                     | Interaction and structure                                                                                                                                              | When to use it                                                                                                                       | What can go wrong                                                                                              |
| -------------------- | ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| Expanded row         | `collection.detail-opening.expanded-row`       | Leading chevron expands a detail panel directly beneath the row inside `table` or `list`. Multiple or single rows expand in place.                                     | Brief supplementary metadata or nested summaries where comparing rows inline matters (Carbon expandable rows, Ant Design embedding). | Long prose or tall forms push subsequent rows off screen; incompatible with `cards`.                           |
| Adjacent inspector   | `collection.detail-opening.adjacent-inspector` | Persistent side-by-side (desktop) or stacked inspector panel beside the collection; clicking another row updates the inspector immediately without closing an overlay. | Rapid sequential review and live operational monitoring (BoltTorrent Classic/Tablo, inbox triage, Ant Design dual-panel).            | Squeezes wide multi-column tables on medium screens; wastes width when nothing is selected unless collapsible. |
| Separate detail view | `collection.detail-opening.detail-view`        | Replaces the collection canvas with a dedicated detail screen featuring a Back button, Escape key return, and focus restoration to the triggering row.                 | Rich items with long descriptions, property sidebars, and activity history (Linear issue detail, Ant Design full-window navigation). | Loses simultaneous sight of neighboring items during rapid triage.                                             |
| Slide-over sheet     | `collection.detail-opening.sheet`              | Right-edge `Sheet` overlay presenting item details while keeping the dimmed collection and scroll position anchored behind it.                                         | Medium-depth details over wide tables or card grids where shrinking the table for a split pane would cause clipping.                 | Modal overlay adds one dismiss step before clicking another row.                                               |
| No detail view       | `collection.detail-opening.none`               | Rows/cards are self-contained; clicking does not open a detail surface.                                                                                                | Simple reference lists or summaries where all fields fit in the row.                                                                 | Forces crowding too many columns into rows when requirements grow.                                             |

## Decision record

```tsx
<CollectionDetail
  decisionId="transfers.detail"
  presentation="adjacent-inspector"
  detail={bindings.detail}
/>
```

```json
[
  {
    "id": "transfers.detail",
    "problem": "collection.detail-opening",
    "context": [
      "Operators step quickly through active transfers to check peers, piece maps, and trackers",
      "Keeping the queue visible while inspecting lets operators spot rate changes across transfers"
    ],
    "references": [
      "collection.detail-opening.adjacent-inspector",
      "principle.context-preservation"
    ],
    "reason": "An adjacent inspector lets operators switch between transfers in a single click without losing sight of the live queue.",
    "alternative": "Switch to collection.detail-opening.sheet if narrow viewports or wider tables make a persistent split pane too cramped."
  }
]
```

## Executable contract

Registered export: `CollectionDetail` inside `CollectionView` from `@amenus/ui/patterns/collection`.

| JSX `presentation` prop | Pattern ID                                     | Layout compatibility                              | Behavior owned by Amenus                                                                                                                                                                                                                    |
| ----------------------- | ---------------------------------------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `"expanded-row"`        | `collection.detail-opening.expanded-row`       | `table` and `list` only (checker rejects `cards`) | Adds an accessible disclosure chevron (`aria-expanded`) to each row and renders `item.detail.properties`, `item.detail.description`, and `detail.actions` (falling back to the item's collection fields) directly beneath the expanded row. |
| `"adjacent-inspector"`  | `collection.detail-opening.adjacent-inspector` | `table`, `list`, `cards`                          | Places a responsive side panel beside the collection on wide containers (stacking cleanly on narrow viewports) with close button, structured fields, description, timeline/activity, and detail actions.                                    |
| `"detail-view"`         | `collection.detail-opening.detail-view`        | `table`, `list`, `cards`                          | Swaps the collection view for a full-width detail layout with a Back trigger, `Escape` return, automatic heading focus, and focus restoration to the opening row.                                                                           |
| `"sheet"`               | `collection.detail-opening.sheet`              | `table`, `list`, `cards`                          | Opens a scoped right-side `Sheet` containing structured detail header, properties, description, activity, and actions, with focus trap and return on close.                                                                                 |
| `"none"`                | `collection.detail-opening.none`               | `table`, `list`, `cards`                          | Disables item detail opening.                                                                                                                                                                                                               |

Allowed props on `CollectionDetail`: `decisionId`, `presentation`, `detail`. (`detail` is required when `presentation !== "none"`, and forbidden when `presentation="none"`.)

## Verification

1. Open an item in each supported mode (`expanded-row`, `adjacent-inspector`, `detail-view`, `sheet`), close it via button and `Escape`, and verify keyboard focus returns predictably without losing active search/filter state.
2. Check `adjacent-inspector` at 1440px (side-by-side) and 375px (stacked) to confirm zero horizontal clipping.
3. Confirm `pnpm check:compositions` rejects `presentation="expanded-row"` paired with `CollectionPresentation layout="cards"`.

## Sources and limits

- [Carbon · Expandable rows](https://www.carbondesignsystem.com/building-blocks/core/components/data-table/guidelines) specifies progressive disclosure via leading row chevrons for brief supplemental details.
- [Ant Design · Navigation to details](https://ant.design/docs/spec/data-list/) compares embedding (expanded rows), dual-panel (adjacent inspector), modal/drawer overlays, and full-window navigation.
- Local Amenus evidence: [Docked inspector](../../packages/ui/src/blocks/detail-inspector/docked.tsx), [Inspector card](../../packages/ui/src/blocks/detail-inspector/card.tsx), and [Linear issue detail](../../apps/studio/src/recreations/linear/issue-view.tsx).
- Current limit: deeply interactive custom form editors inside details (such as full rich-text editors or multi-step wizards) remain application-owned dialogs triggered from detail actions rather than inline fields of `CollectionDetail`.
- When nothing fits: choose the nearest supported approach and record a `"gap"` string on its decision record describing the unmet requirement (see [Pattern index](README.md#when-no-approach-fits-recording-a-gap)).
