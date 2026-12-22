# How should people access secondary actions on a row?

**Problem** `item.secondary-actions` · **Status** Implemented constrained JSX pattern.

## Scope and inherited context

In a collection row—whether a compact issue row, an aligned table row, or a summary card—the primary interaction opens or selects the item. Secondary commands such as Duplicate, Copy email, Archive, or Delete need a predictable entry point without interrupting scanning or crowding out the title.

In Studio's [Linear recreation](../../apps/studio/src/recreations/linear/issue-view.tsx), the issue row exposes Duplicate and Delete through both a context menu and a visible More button. In the [Customer table](../../packages/ui/src/blocks/data-table/default.tsx), each row renders a single More button without a context menu. Comparing both cases clarifies when a context menu earns its complexity versus when a visible button alone is sufficient.

This choice interacts with [multi-selection](multi-selection.md): when several rows are selected, individual row actions can be kept, disabled, or hidden via `CollectionSelection`'s `rowActionBehavior` prop so users do not confuse a single-row command with a batch operation.

## Context to inspect

- **Discoverability vs. frequency:** Must commands be obvious on first use, or is one single command (such as Copy email or Retry) frequent enough to warrant direct one-click exposure?
- **Supported input methods:** Must touch, keyboard, and mouse users all reach the commands? A right-click context menu alone has no standard touch gesture.
- **Horizontal budget:** Check long titles and multiple metadata fields at the narrowest supported width. Does a persistent trigger cause unacceptable truncation?
- **Visual density vs. space:** Is the problem repeated visual noise across idle rows, or actual lack of horizontal room? Revealing a button on hover/focus reserves the slot and solves only visual noise.
- **Product convention:** Do users already rely on right-clicking rows across the workspace (as in Linear or desktop file managers)?

## Default

Start with `visible-menu` (`item.secondary-actions.visible-menu`) when rows have 2+ secondary commands and the product does not establish a right-click context menu convention. It gives pointer, keyboard, and touch users one stable, discoverable entry point.

Displace `visible-menu` with:

- `button-and-context` when experienced desktop users expect right-click context menus AND the product must also support touch or occasional users.
- `context-only` when the product is desktop-only (no touch requirement), right-click + keyboard shortcuts are established conventions, and reclaiming the trailing button width meaningfully improves title legibility.
- `direct-action` when one high-frequency command benefits from immediate one-click access (remaining commands go into an adjacent overflow menu).
- `reveal-on-hover` when desktop-only rows (no touch input) have horizontal room for a reserved slot and persistent buttons create visual clutter.
- `none` when items have no per-row secondary commands (all actions live in the detail view or batch toolbar).

## Approaches

| Approach                      | Pattern ID                                  | When to use it                                                                                                                                              | What can go wrong                                                                                                                                                |
| ----------------------------- | ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Visible menu                  | `item.secondary-actions.visible-menu`       | General web tables and lists where occasional users need a discoverable More menu without expecting right-click behavior (e.g., Customer table Copy email). | Takes one trailing slot per row; power users in desktop-style tools may still try right-clicking.                                                                |
| Visible menu and context menu | `item.secondary-actions.button-and-context` | Mixed-input workspaces where power users right-click rows and touch/new users rely on a visible More button (e.g., Linear recreation).                      | Both entry points must stay synchronized from one command list; still costs one trailing slot.                                                                   |
| Context menu only             | `item.secondary-actions.context-only`       | Desktop-only dense workspaces with an established right-click + keyboard shortcut convention where reclaiming horizontal room for titles matters.           | Touch users and unfamiliar keyboard users cannot discover or trigger commands without another path.                                                              |
| Direct action                 | `item.secondary-actions.direct-action`      | One frequent command (such as Copy, Retry, or Pin) warrants one-click access; secondary commands stay in an optional overflow menu.                         | Promoting multiple direct buttons crowds out titles and creates noisy rows; promote at most one primary inline command.                                          |
| Reveal on hover or focus      | `item.secondary-actions.reveal-on-hover`    | Dense desktop-only lists (no touch input) that have room for a stable trailing slot, where idle rows feel busy with repeated More icons.                    | Fails if space is not reserved (causes layout shift on hover) or if used when touch input is supported (rejected by the checker when `inputs` includes `touch`). |
| No row actions                | `item.secondary-actions.none`               | Read-only collections or workflows where actions happen only inside the detail panel or batch toolbar.                                                      | Forces extra navigation when users want to act on a single row quickly.                                                                                          |

## Decision record

Mixed-input issue list (`button-and-context`):

```tsx
<CollectionRow item={bindings.issue}>
  <RowTitle text={bindings.issueTitle} />
  <RowActions
    decisionId="issues.row.secondary-actions"
    access="button-and-context"
    commands={bindings.issueCommands}
  />
</CollectionRow>
```

```json
[
  {
    "id": "issues.row.secondary-actions",
    "problem": "item.secondary-actions",
    "context": ["Dense issue list", "Existing context menu", "Touch support required"],
    "references": [
      "item.secondary-actions.button-and-context",
      "principle.discoverability",
      "principle.input-parity"
    ],
    "reason": "Keep More because the context menu alone has no established touch entry point.",
    "alternative": "Use item.secondary-actions.context-only if touch support is dropped and desktop keyboard/context paths cover every user."
  }
]
```

Customer table with button-only Copy email (`visible-menu`):

```tsx
<CollectionPresentation
  decisionId="customers.presentation"
  layout="table"
  items={bindings.items}
  fields={bindings.fields}
>
  <RowActions
    decisionId="customers.row-actions"
    access="visible-menu"
    commands={bindings.rowCommands}
  />
</CollectionPresentation>
```

```json
[
  {
    "id": "customers.row-actions",
    "problem": "item.secondary-actions",
    "context": [
      "Customer table needs keyboard-accessible Copy email and View invoices commands without opening the row",
      "No workspace-wide right-click context menu convention exists"
    ],
    "references": ["item.secondary-actions.visible-menu", "principle.discoverability"],
    "reason": "A visible More menu button gives mouse, keyboard, and touch users direct access to Copy email without introducing an unexpected context menu.",
    "alternative": "Switch to item.secondary-actions.direct-action if Copy email becomes the single dominant per-row action."
  }
]
```

## Executable contract

Registered export: `RowActions` inside `CollectionPresentation` or `CollectionRow` from `@amenus/ui/patterns/collection` (also re-exported from `@amenus/ui/patterns/row-actions`). Every pattern ID derives directly from the prop literal: `item.secondary-actions.<access>`.

| JSX `access` prop      | Pattern ID                                  | Behavior owned by Amenus                                                                                                                                                                     |
| ---------------------- | ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `"visible-menu"`       | `item.secondary-actions.visible-menu`       | Render a visible More icon button opening a `DropdownMenu` bound to `commands`. No context menu is attached.                                                                                 |
| `"button-and-context"` | `item.secondary-actions.button-and-context` | Render a visible More button and connect the enclosing row's `ContextMenu` to the exact same `commands`.                                                                                     |
| `"context-only"`       | `item.secondary-actions.context-only`       | Attach the row's `ContextMenu` and keyboard menu trigger (`Shift+F10` / ContextMenu key). Release the trailing button slot to content.                                                       |
| `"direct-action"`      | `item.secondary-actions.direct-action`      | Render the first command marked `primary: true` (or the first command) as a compact direct `Button`, placing any remaining commands in a trailing More `DropdownMenu`.                       |
| `"reveal-on-hover"`    | `item.secondary-actions.reveal-on-hover`    | Render the More button inside a reserved `ItemActions reveal` slot that stays spatially stable, fades in on `:hover`/`:focus-within` on fine pointers, and stays visible on coarse pointers. |
| `"none"`               | `item.secondary-actions.none`               | Omit row triggers and context menu bindings entirely.                                                                                                                                        |

The application supplies `commands` (either a static `CollectionCommand[]` for `CollectionRow` or a `(item) => CollectionCommand[]` resolver for `CollectionPresentation`). Amenus owns accessible trigger names (`Actions for <item>`), destructive separator grouping, disabled state enforcement, keyboard focus return, and omitting both trigger and reserved space when no commands are available for an item.

## Verification

1. Test a long title and multiple badges at 1440px and 375px; verify zero overlap and zero title-width jump on hover in `reveal-on-hover` and `visible-menu`.
2. In `button-and-context`, invoke Duplicate from both the More button and the context menu on the same row; confirm both target that exact item and respect `disabled: true`.
3. In `visible-menu`, navigate by keyboard (`Tab`, `Enter`, arrow keys, `Escape`), trigger Copy email, and confirm focus returns to the More trigger.
4. Pass an empty command list for a row and confirm no button, gap, or focusable trigger remains.
5. Confirm `pnpm check:compositions` rejects changing `access="button-and-context"` to `access="context-only"` while the decision still cites `item.secondary-actions.button-and-context`.

## Sources and limits

- Local Amenus evidence: [Linear issue row](../../apps/studio/src/recreations/linear/issue-view.tsx) and [Customer table](../../packages/ui/src/blocks/data-table/default.tsx).
- [Ant Design · Keep It Lightweight](https://ant.design/docs/spec/lightweight/) compares persistent tools with hover-revealed contextual tools.
- [Linear · Selecting issues](https://linear.app/docs/creating-issues#select-issues) documents row context menus and keyboard shortcuts.
- Current limit: arbitrary custom JSX popovers inside row actions are outside the constrained command contract; commands execute typed application handlers and may optionally declare `confirm` metadata for destructive confirmation.
- When nothing fits: choose the nearest supported approach and record a `"gap"` string on its decision record describing the unmet requirement (see [Pattern index](README.md#when-no-approach-fits-recording-a-gap)).
