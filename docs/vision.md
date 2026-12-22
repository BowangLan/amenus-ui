# Constrained JSX for composition, JSON for design decisions

**Proposal.** A user describes a task. A designer or an LLM matches it to documented patterns and produces two files in the application. **JSX defines what to render. JSON records why the author chose it.** Amenus checks the files together. The application's normal build compiles the JSX. React renders it without calling a model or reading the decision file.

Today, [blocks](../README.md) are hand-authored TSX and can use layout classes. The restrictions below would apply to designated composition files. This proposal leaves existing blocks, profiles and recipes unchanged.

## How a request becomes an interface

The goal is for every supported composition to work well, even when two designers pick different approaches. A pattern guide helps an author choose. A tested React implementation makes that choice repeatable.

1. **Establish context.** The user supplies the goal and product constraints. A script lists the parent view's slots, registered patterns and available application bindings. An LLM can match these facts to the project's conventions and ask about gaps that change the choice, such as which devices must work.
2. **Select a pattern.** A person or model compares the task with the guide's default, alternatives, examples and reasons to depart from the default. A list inside an existing dashboard inherits a different scope from a full collection browser. The same component can support both.
3. **Author the pair.** The author chooses registered components, their arrangement, allowed props and named application bindings. They record each consequential choice once and link it to the JSX with a stable ID.
4. **Check and render.** Static checks reject invalid compositions or incomplete decisions before the build. React runs the accepted composition. Amenus patterns implement layout and interaction using shared components. The application supplies live data and executes commands.

## One choice in two files

Suppose Duplicate and Delete already appear in a row's context menu. A visible More button takes space from the title, but the workspace must also work on touch devices. The [secondary actions guide](patterns/secondary-actions.md) explains when the second entry point is worth keeping.

**`IssueRow.ui.tsx`** — the author supplies this JSX inside an application-owned wrapper. The names are illustrative proposed APIs.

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

**`IssueRow.decisions.json`** — this record documents a choice for the row definition. Every issue rendered from it shares that decision.

```json
[
  {
    "id": "issues.row.secondary-actions",
    "problem": "item.secondary-actions",
    "context": ["Dense issue list", "Existing context menu", "Touch support required"],
    "references": ["item.secondary-actions.visible-menu", "principle.discoverability"],
    "reason": "Keep More because the context menu alone has no established touch entry point.",
    "alternative": "Use the context menu alone if all supported inputs can reach the commands."
  }
]
```

The access mode and command binding live in JSX alone. Every decision must reference at least one documented pattern or principle. The checker joins each record to its JSX element by ID. Changing the prose cannot change the UI. Changing the JSX to a context menu alone would invalidate the visible-menu reference. The [composition checks](composition-checks.md) catch that mismatch.

## Who owns what

| Owner                     | Maintains                                                                                                                 | How it changes                                                                                                   |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Product owner or designer | User goals, target devices, workflow requirements and explicit preferences                                                | Supplies missing facts and resolves product tradeoffs                                                            |
| Application developers    | Data access, domain types, permissions, action handlers and the bindings exposed to JSX                                   | Add a binding when the application gains a capability                                                            |
| Application team          | The paired JSX and decision JSON in its repository                                                                        | A human or LLM drafts and revises them together as the feature evolves                                           |
| Amenus design maintainers | Principles, pattern guides and evidence from real interfaces                                                              | Review [case studies](pattern-authoring.md), including proposals from an LLM, and refine defaults and exceptions |
| Amenus engineers          | Registered React patterns, allowed compositions, checkers, shared components and [typed recipes](typed-recipe-cutover.md) | Implement and test new options in the library before exposing them to authors                                    |
| Profile maintainers       | [Profile JSON](design-systems.md) for a product's visual identity                                                         | Change typography, spacing and other supported values independently of the feature                               |

A model can propose a new pattern. It cannot make that pattern available by writing a new tag, inline implementation or CSS override in a feature.

## What is deterministic

A second LLM run can produce a different proposal. Rebuilding an accepted pair requires no new proposal. With the same files and pinned catalog, tools and bindings, the checks should yield the same diagnostics. With the same data, state, profile and rendering environment, the components should produce the same structure, layout and behavior. Data, focus, viewport and content length can change what appears according to those implementations.

For example, an issue composer can contain a property group. The author selects which properties to expose. The group determines how editors wrap, how overflow works and how keyboard focus moves. The profile affects how much fits. None of those runtime adjustments needs another design decision from the model.

## How the system improves

Start with the [pattern index](patterns/README.md). Follow the [implementation loop](implementation-loop.md) to gather evidence, try one decision in two views and identify the smallest change that would make it reusable.

A missing precedent calls for better guidance. An invalid combination that passes validation calls for a tighter contract. A valid combination that loses an action on a narrow screen calls for a component fix and a regression test. Feed each finding back to its owner so the next application benefits from the same work.
