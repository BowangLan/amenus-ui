# The Amenus implementation loop

**Build a short list of design problems from published guidance, real products and existing Amenus code.** Then pick one problem, try it in two places and fix the first obstacle to reuse.

## Build the initial pattern list

The design maintainer owns the [pattern index](patterns/README.md). Start with one family of interfaces, such as lists and tables. A person or LLM can gather examples and draft entries.

1. **Read published guidance.** Walk through [Ant Design’s Data List](https://ant.design/docs/spec/data-list/) and [Carbon’s data table guidelines](https://www.carbondesignsystem.com/building-blocks/core/components/data-table/guidelines). Turn each recurring task into a question. Put the suggested approaches and their tradeoffs under that question.
2. **Check real workflows.** Compare how products such as Linear and GitHub solve the same problem. Add alternatives and conditions missing from the guides. Link the exact page or captured state. Label inferred reasons.
3. **Audit Amenus.** Inspect blocks and Studio recreations for more examples. Record what actually works, which parts are static and where authors still need custom layout. Link the relevant code.

Merge entries that ask the same question. Keep the source links and conflicting recommendations. The maintainer reviews the list and picks a question with two concrete uses and a meaningful difference between them. Use the [authoring workflow](pattern-authoring.md) to turn that entry into a guide if one is missing.

## Why start with row actions?

How should someone reach a secondary action without opening the item?

- **First case.** In [Studio’s Linear recreation](../apps/studio/src/recreations/linear/issue-view.tsx), Duplicate appears in both the More menu and the row context menu. Try preserving that behavior with shared components.
- **Second case.** The [customer table](../packages/ui/src/blocks/data-table/default.tsx) has a More button with no action attached. Give a second author a new requirement, such as copying the customer’s email using the button alone. Can the same building blocks handle it without adding a right-click menu?

The [row actions guide](patterns/secondary-actions.md) describes two proposed modes. Both include a context menu. The second case tests whether the existing dropdown is enough before anyone adds another mode.

## What to gather for each task

Bring two things to each pass. Keep them short enough to fit in the change description.

| Input    | What belongs here                                                                          | Example                                                                                           |
| -------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| Task     | What the application needs, where the task happens and which constraints change the answer | A customer row needs a keyboard-accessible way to copy an email without opening the customer.     |
| Evidence | A link to a real interface or source, what it does and what remains unknown                | The table renders a labeled button. Its source gives no evidence about which commands users need. |

The copy action is a proposed requirement. Keep it separate from observations. Record conventions, layout constraints and exceptions alongside the choice they affect. Add a shared term only when multiple cases need the same distinction.

## Run one pass

1. **Try what exists.** A maintainer gives a designer or LLM the task, relevant guides and available components. The author drafts the JSX and linked decision for the first task. Record the first point where guidance runs out or custom markup seems necessary. Check whether a proposed component such as `RowActions` is actually exported.
2. **Fix the smallest gap.** Use the table below to decide who changes what. After a fix, rerun the first task. If existing pieces already work, skip the change.
3. **Try again independently.** Give another designer or a fresh model session the second task and updated materials. Withhold the first solution. Check both rendered results against their tasks. A different choice can be correct if the surrounding constraints differ.

| What blocked the attempt?                               | Who acts and what changes?                                                                                               |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| The author cannot tell which approach fits.             | The design maintainer adds a contrast or exception to the [pattern guide](pattern-authoring.md).                         |
| The application has no copy command.                    | The application developer supplies the handler and binds it to the current customer.                                     |
| The author needs custom layout or the menu loses focus. | An Amenus engineer extends or repairs the smallest shared component that owns that behavior.                             |
| An invalid choice passes review repeatedly.             | An Amenus engineer adds a failing example and automates the [check](composition-checks.md) when the rule is unambiguous. |

## When to move on

Check that both menus duplicate the intended issue and that a keyboard user can copy the correct customer’s email. Each composition must use supported components without custom HTML or styling, and its decision must cite a relevant pattern or principle. Review the pair manually while the proposed tooling is unavailable.

Keep the two examples and a regression check for any failure you fixed. Link the new evidence or guide back to the index. If reuse still fails, that failure starts the next pass. Otherwise, take the next question from the index, such as what happens to row actions during multi-selection.
