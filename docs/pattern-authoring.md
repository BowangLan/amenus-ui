# From a product example to a reusable pattern

Use this workflow to extend the [constrained JSX vocabulary and design guidance](vision.md). Preserve enough of the original situation that another designer or model can tell when the same choice would be a mistake.

Amenus maintainers own the shared knowledge. A **case study** describes what one product did in a particular situation. A **pattern guide** helps someone facing the same problem choose among approaches. Several cases can inform one guide, and one case can inform several guides. The application keeps its own JSX and decision JSON. A feature change can suggest a revision to a guide without changing it automatically.

## Before you start: sort the source material

Published systems group their guidance for readers, and one page usually mixes several kinds of content. Ant Design's Data List page alone covers list types, filtering, paging, detail navigation and batch operations, which are separate use cases here. Classify each section of a source, not each page.

| If the section…                                   | It becomes               | Where it goes                                                                                      |
| ------------------------------------------------- | ------------------------ | -------------------------------------------------------------------------------------------------- |
| Offers alternatives that depend on context        | A use case with patterns | A pattern guide, placed in the [library tree](patterns/README.md#how-the-library-is-organised)     |
| Is always true and explains a trade-off           | A principle              | [principles.md](patterns/principles.md). Reuse an existing principle ID when the idea is the same  |
| Has one right answer: a value, a format, an order | A rule                   | A catalog default, the context file, a recipe or the component itself. It gets no ID and no record |
| Arranges a whole page                             | A page-level use case    | A guide whose patterns open the use cases beneath them                                             |

Add one row per section to the [pattern index](patterns/README.md) with its source link and status before writing anything longer. Promote a row to a full guide when a composition needs it. Then follow the steps below for that guide.

## 1. Capture the case

Record the source, the particular view and state, the user's task, the entry point and what the surrounding interface already provides. Include relevant data sizes, input methods and product conventions when known. Mark unknowns explicitly. A screenshot can establish the resting layout. To establish keyboard behavior, inspect the implementation or exercise it.

Keep evidence attached to each claim. For example, consider Linear's issue composer.

| Evidence                                                                                          | What it supports                                                                                                                                                              |
| ------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Observation of the desktop composer                                                               | Team and Template appear above the title. Status, priority, assignee, project and labels share a row below the editor. More follows those controls even with space remaining. |
| [Linear's account of the redesign](https://linear.app/changelog/2021-02-25-new-issue-creation-ui) | The team wanted to support creating several issues and looking up information without losing the current task.                                                                |
| [Template documentation](https://linear.app/docs/issue-templates)                                 | The team affects available templates. A template can populate multiple properties.                                                                                            |
| Inference                                                                                         | Placing template selection before writing gives the user a chance to set several values before editing them individually.                                                     |
| Open question                                                                                     | Which properties stay visible when values grow, the window narrows or another team configures a different workflow?                                                           |

The observation of five controls is evidence about this example. It supplies no universal maximum.

## 2. Recover the design questions

Walk from the containing workflow down to the relevant region. For each choice, describe what was already decided, what was still open and what the chosen approach implies for its children.

In the composer, the task explains why creation can happen over the current screen. The distinction between writing and assigning metadata explains why an editor and a property group can coexist. The property group raises a narrower question about which values need to be visible while writing.

Use this test for the wording of the question. Could a valid answer remove the control entirely? Asking when to hide a More button assumes a button exists. Asking how someone accesses secondary actions leaves room for other solutions.

## 3. Compare approaches

Find a second case or vary a single fact. Label hypothetical examples as such. Look for a situation where the initial choice stops working.

For instance, if a template supplies an unexpected assignee, showing that value can prevent a mistake even when people rarely change it. A guide based solely on editing frequency would miss the cost of an incorrect default. This suggests a reason to expose a value. It still needs evidence before becoming a general recommendation.

Compare cases by task, content, space and surrounding conventions. Preserve disagreements when the evidence allows several explanations. Use the [secondary actions example](patterns/secondary-actions.md) as a model for recording alternatives.

## 4. Write or revise the guide

Use these headings for a new entry. When an existing guide addresses the same problem, add the missing case or refine its boundaries there.

| Section             | What to write                                                                                                           |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Problem and scope   | A stable identifier, the user's goal, the parent composition and decisions inherited from it                            |
| Context to inspect  | Facts that can change the answer, how to obtain them and what remains unknown                                           |
| Default             | The starting approach, why it usually works here and what would displace it                                             |
| Approaches          | For each option, its interaction, benefits, costs, examples and a situation where it fails                              |
| Decision record     | A JSX example paired by ID with a JSON decision, its context, references and any exception to the default               |
| Executable contract | Registered React exports, allowed props, child slots, bindings, decision sites and behavior owned by the implementation |
| Verification        | Contrasting cases for selection and concrete states to exercise for each implementation                                 |
| Sources and limits  | Product links, inspected code, observed states, inferred explanations and unresolved questions                          |

## 5. Connect the guide to an implementation

1. **Research.** A person or an LLM can draft the comparison and propose an example. Design maintainers review the evidence, assign stable IDs to the problem and approaches, and mark which options are documentation only.
2. **Implementation.** Amenus engineers implement a reusable React pattern with shared components and recipes. They register its allowed props and children, identify which choices need a decision record and map each supported variant to its guide entry.
3. **Verification.** Keep an accepted JSX and JSON pair alongside examples that must fail, such as a styling override, a missing record or a mismatched reference. Run [the proposed checks](composition-checks.md) against those examples. Exercise the rendered pattern before making it available to applications.

A guide can change without a React release when the evidence or explanation improves. A new composition option needs an implementation and tests before authors can select it.

## 6. Feed findings back into the system

A review should identify exactly what changed and which examples would reveal a regression.

- **New evidence for an existing choice.** Link the case and retain the original task and constraints.
- **A counterexample to the default.** Revise the conditions and keep both cases as selection tests. Revisit decisions that depended on the old guidance.
- **A missing approach.** Describe its inputs and behavior, then implement and verify it before exposing it to generation.
- **A failure in a supported composition.** Reproduce the failing state. Fix the shared implementation or narrow the allowed inputs. Preserve the state as a regression test.

For a visual change to an existing component or block, follow the [Impact workflow](impact.md). For measurements and styling decisions specific to a profile, use its [profile specification](profile-spec.md). Keep the reusable guide focused on the choices that transfer across products.
