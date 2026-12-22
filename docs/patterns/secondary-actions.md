# How should people access secondary actions on a row?

**Problem** `item.secondary-actions` · **Status** Worked example for the [proposed design language](../vision.md). The pattern identifiers below are illustrative. The existing React components can demonstrate these approaches, but there is no composition compiler yet.

## Scope and inherited context

In Studio's [Linear recreation](../../apps/studio/src/recreations/linear/issue-view.tsx), the issue title opens the issue. Priority, status, project, labels and assignee already have direct controls. The row also shows the issue ID. The remaining question is how someone can find operations such as Duplicate and Delete without interrupting scanning.

**Observed in the recreation.** The row includes both a context menu and a visible More button. This establishes what the Studio example renders. The rationale below is a proposed design decision for this scenario. It makes no claim about Linear's internal research.

## What to inspect

- Which actions must be obvious on first use? Which ones already have another accessible entry point?
- What needs space in the row? Check long titles and several labels at the narrowest supported width.
- Is the problem repeated visual noise, insufficient room for content, or both? A hidden trigger with a reserved slot only addresses the first.
- Which input methods does the product support? Is a context menu already a learned convention here?

## Default and alternatives

Start with a visible More button when people need to discover a group of secondary actions. It costs one slot and gives the group a stable location. Review these alternatives before adding a trigger to every row.

| Approach                 | When to use it                                                                                                                | What can go wrong                                                                                             |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Direct action            | A frequently used command such as assigning an issue benefits from one-click access.                                          | Repeating several commands can crowd out the title. Promote specific commands individually.                   |
| Visible menu             | A shared list with occasional users needs a discoverable entry point for Duplicate and Delete.                                | The trigger competes with other metadata. Measure what truncates.                                             |
| Reveal on hover or focus | A desktop list has room for a stable slot but idle rows look busy.                                                            | Hover alone misses keyboard and touch users. Revealing the button can move content unless space is reserved.  |
| Existing context menu    | A dense workspace already exposes the same commands through a familiar menu with equivalent access for every supported input. | Removing the visible trigger can leave users unable to find or invoke an action. Check the other paths first. |
| Selection toolbar        | Archiving several selected rows is the common task.                                                                           | Selection adds a step for a single row. Make the affected items clear before running a command.               |

These approaches can coexist. A visible button and a context menu can expose the same commands. Keep both when the second entry point makes the commands accessible to more people.

## Decision for a mixed-input workspace

Assume the workspace must support touch, mouse and keyboard. Experienced users already know the right-click menu and its keyboard shortcut. The More button shortens the visible title, but it is the only established touch entry point. Keep the visible trigger and share the commands. The [example decision record](../vision.md#record-the-choice-then-compile-it) captures those assumptions.

Now remove the touch requirement for a desktop deployment. The pointer and keyboard paths still cover the same commands. Omitting the extra trigger can give that space back to the title. Check that the slot actually disappears when the trigger is omitted.

## Proposed executable contract

For `item.secondary-actions.visible-menu`, the author selects a nonempty, ordered set of registered actions and optionally identifies an existing context menu on the same row. The application supplies the current item, command handlers and availability rules.

The pattern owns the trailing slot, accessible button name, menu structure, placement and focus behavior. When two menus share a command, both read its label, disabled state and handler from the same definition. Reject an unknown action or a shared menu bound to a different item.

## Verification

1. Try a long issue title and multiple labels at wide and narrow widths. Check for overlap and unintended changes in title width when the pointer enters the row.
2. Open the menu by keyboard, dismiss it and verify that focus returns to its trigger. Exercise the visible trigger on touch without hovering first.
3. Open each menu on the same row. Check that Duplicate targets that issue and that a disabled Delete command cannot run from either menu.
4. Repeat with another profile. The space available may change. Both entry points should still target the same issue.

## Sources and limits

The [Studio implementation](../../apps/studio/src/recreations/linear/issue-view.tsx) is the local case. Ant Design's [Keep It Lightweight](https://ant.design/docs/spec/lightweight/) supplies examples of persistent and revealed tools. The mixed-input and compact desktop cases are hypothetical comparisons. The verification steps describe expected behavior for a future implementation.
