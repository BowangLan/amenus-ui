# A design language for composing interfaces

**Proposal.** A designer or an LLM should be able to describe an interface by choosing documented patterns and binding them to product data and actions. Amenus should turn those choices into a working UI deterministically. The composition language and compiler described here are future work.

Consider a request to let people duplicate an issue from a dense list. A person or model can decide whether the existing context menu is enough, given the other ways people use that list. Once the decision is made, there should be no further guesswork about which elements to render, where to place the trigger, how to restore focus or which classes to emit.

## Where the decisions live

| Question                             | Owner                                                                                                                                   |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| What is the user doing here?         | Product context, including the current task, data, available space, input methods and choices inherited from the parent view            |
| Which approaches fit this situation? | A pattern guide organized around a specific design problem, with a default, reasons to depart from it, alternatives and examples        |
| What did we choose here, and why?    | A typed decision that identifies its scope, context, choice and supporting patterns or principles                                       |
| What can be composed?                | Each executable pattern defines legal inputs, child patterns, slots, defaults and behavior                                              |
| What gets rendered?                  | A compiler expands the selected patterns into a component tree. A framework renderer supplies the markup and bindings                   |
| How does it look?                    | The active [profile](design-systems.md) and [typed recipes](typed-recipe-cutover.md) provide visual values and apply them to components |

Today, block authors write TSX and can use `className` for layout under the [current block guidelines](../README.md). The proposal extends the guarantees of the component system to the composition of those blocks. It leaves the current authoring workflow in place while the language is developed.

## Select a pattern in context

Start with the problem and the parent composition. A table on a dashboard may already have a preset scope and a toolbar. A decision about filtering inherits both. A full collection browser using the same table may need a different set of controls.

A person or model matches those facts to the guidance. Keep reasons and tradeoffs in readable prose. Encode a restriction when it can be checked reliably. For instance, a dense row may favor a contextual menu. A required operation with no reachable keyboard path rules out that implementation.

Two people may make different defensible choices. Each supported choice should yield a complete, usable interface. Test the alternatives directly, including combinations with neighboring patterns.

## Record the choice, then compile it

Every composition decision must reference at least one known pattern or principle. A reference explains the basis for the decision. A principle such as discoverability can support several solutions, so the record also needs an unambiguous executable choice.

Here is one proposed record for the [secondary actions guide](patterns/secondary-actions.md). The field names and identifiers are illustrative.

```json
{
  "id": "issues.row.secondary-actions",
  "scope": "issues.row",
  "problem": "item.secondary-actions",
  "context": ["issues.dense-list", "issues.row-context-menu", "workspace.touch-support"],
  "references": ["item.secondary-actions.visible-menu", "principle.discoverability"],
  "choice": {
    "pattern": "item.secondary-actions.visible-menu",
    "actions": ["issue.duplicate", "issue.delete"],
    "shareWith": "issues.row-context-menu"
  },
  "reason": "Keep a visible entry point for touch users and share the existing menu's commands."
}
```

The application supplies the named actions and context. The compiler resolves references, validates the parameters for the chosen pattern and expands its children. Both entry points use the same definition for each command. The renderer never interprets the free-text reason as instructions.

Patterns can compose recursively. An issue composer can provide slots for a context header, an editor, a property group and a submission bar. The property group can accept an ordered list of fields and use a shared property editor for each one. The author chooses which fields to expose. Amenus determines how a field displays its value, opens its control and handles overflow.

A parent can make decisions once for all its children. For example, one row definition governs every issue in a list. Record an exception where the behavior changes. The number of records should follow the number of choices a designer actually made.

## What deterministic generation means

- **Bounded input.** Authors choose named patterns, supported options, content and application bindings. Generated compositions cannot inject arbitrary JSX, HTML, CSS, class names or layout utilities. Shared implementation code owns those details.
- **Repeatable output.** Fix the specification, pattern and compiler versions, target renderer and profile. Compilation should produce the same structure and bindings. At runtime, data, state and available space can vary according to defined behavior, including wrapping and overflow.
- **Explicit gaps.** Unknown references, missing bindings and incompatible children should produce a diagnostic at the affected scope. If a design needs a new layout, extend the shared vocabulary and verify it there. An unsupported request must never silently fall back to model-written markup.
- **Independent presentation.** Switching profiles can change typography, spacing and how much content fits. It should preserve the chosen interaction and content relationships. The pattern defines how to adapt when space changes.

## How to tell whether this works

Start with one existing Studio example. Use the [authoring process](pattern-authoring.md) to derive the alternatives and their limits. Then test two things separately.

1. **Selection.** Give each author the same task twice, changing one fact such as adding touch support. Check whether they can find the relevant guide, identify the new constraint and record an eligible choice. Several answers may qualify.
2. **Execution.** Exercise every supported alternative with representative data and interaction states. Check deterministic output, keyboard access, long content, narrow layouts and profile changes. Keep track of every point where the example still needs custom markup.

A failure to find the right precedent calls for better documentation. A permitted combination that loses an action or breaks the layout calls for a change to the pattern, its constraints or its implementation.
