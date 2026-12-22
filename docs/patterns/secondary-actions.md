# How should people access secondary actions on a row?

**Problem** `item.secondary-actions` · **Status** Proposed [constrained JSX pattern](../vision.md). The Studio example exists today. The JSX API and decision checks below are illustrative.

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

Assume the workspace must support touch, mouse and keyboard. Experienced users already know the right-click menu and its keyboard shortcut. The More button shortens the visible title, but it is the only established touch entry point. Keep the visible trigger and share the commands. The [paired JSX and JSON example](../vision.md#one-choice-in-two-files) shows exactly what the author supplies.

Now remove the touch requirement for a desktop deployment. The pointer and keyboard paths still cover the same commands. Omitting the extra trigger can give that space back to the title. Check that the slot actually disappears when the trigger is omitted.

## Proposed React contract

The author places one `RowActions` in the row’s trailing slot, selects an `access` mode, supplies a registered command binding and links a decision with `decisionId`. These two options illustrate the proposed mapping. The remaining approaches above are documented alternatives.

| JSX access mode      | Pattern ID                            | Behavior owned by Amenus                                                              |
| -------------------- | ------------------------------------- | ------------------------------------------------------------------------------------- |
| `button-and-context` | `item.secondary-actions.visible-menu` | Render a visible More button and connect the row's context menu to the same commands. |
| `context-only`       | `item.secondary-actions.context-menu` | Keep the context menu and its keyboard path. Release the button's space to the title. |

The application supplies the current issue and an ordered list of commands. It owns each command's label, availability, permissions and handler. Both entry points share those definitions. Amenus owns the accessible trigger name, menu layout, focus behavior and the empty state. If no commands are available to show, omit both entry points and the reserved space.

The [cross-file check](../composition-checks.md#trace-a-failure) catches a reference that contradicts the selected mode. The reviewer still needs to establish whether the supported devices have a usable path.

## Verification

1. Try a long issue title and multiple labels at wide and narrow widths. Check for overlap and unintended changes in title width when the pointer enters the row.
2. In each mode, open the menu by keyboard, dismiss it and check where focus returns. In the visible mode, tap More without hovering first.
3. In the visible mode, open each menu on the same row. Check that Duplicate targets that issue and that a disabled Delete command cannot run from either menu.
4. Try an empty command list and confirm that no gap or focusable trigger remains. Repeat with another profile and check that commands still target the same issue.

## Sources and limits

The [Studio implementation](../../apps/studio/src/recreations/linear/issue-view.tsx) is the local case. Ant Design's [Keep It Lightweight](https://ant.design/docs/spec/lightweight/) supplies examples of persistent and revealed tools. The mixed-input and desktop-only cases are hypothetical comparisons. The verification steps describe expected behavior for a future implementation.
