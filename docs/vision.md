# Constrained JSX for composition, JSON for design decisions

**Proposal.** A user describes a task. A designer or an LLM matches it to documented patterns and produces two files in the application. **JSX defines what to render. JSON records why the author chose it.** Amenus checks the files together. The application's normal build compiles the JSX. React renders it without calling a model or reading the decision file.

Today, [blocks](../README.md) are hand-authored Studio examples with embedded sample data that can use layout classes. Executable patterns in `packages/ui/src/patterns/` currently **sit beside** existing blocks: both compose the same `@amenus/ui/components/*` primitives and typed-recipe CSS pipeline, while patterns accept typed application bindings instead of hardcoded fixtures and enforce the constrained JSX rules below. Existing blocks remain unchanged in this phase; consolidating collection blocks onto the shared pattern runtime is a separate follow-up tracked in [limitations](patterns/limitations.md#2-architecture--existing-blocks).

## How a request becomes an interface

The composition vocabulary is **closed** and grows only by adding and testing new patterns in Amenus. Authors compose registered pattern slots (`CollectionView`, `CollectionToolbar`, `CollectionPresentation`, and their sibling slots) rather than inventing ad-hoc markup or styling. The goal is for every supported composition to work well, even when two designers pick different approaches. A pattern guide helps an author choose. A tested React implementation makes that choice repeatable.

1. **Establish context.** A typed context file (`app.context.json`, optionally extended by `<View>.context.json`) declares shared environment facts: supported `inputs`, established `conventions`, `containerRole`, and `density`. Child context files inherit and override their parent via `extends`.
2. **Select a pattern.** Patterns form a [tree of use cases](patterns/README.md#how-the-library-is-organised). Choosing one can open further use cases that exist only beneath it, so the author reads only the branch they chose. A person or model compares the task with the guide's default, alternatives, examples and eligibility rules against the resolved context. A site that accepts the problem's documented default needs no decision record. When no supported approach fits a requirement, choose the nearest supported approach and record a `gap` describing what is unmet.
3. **Author the pair.** The author chooses registered components, their arrangement, allowed props and named application bindings. Each departure from a default — or any site recording a `gap` — gets a stable `decisionId` linked to a record in `*.decisions.json` (optionally citing an upstream `parent` record in the same file).
4. **Check and render.** Static checks reject invalid compositions, context-ineligible options, undocumented departures or incomplete decisions before the build, and list any recorded `gap` markers with a count without failing the check. React runs the accepted composition. Amenus patterns implement layout and interaction using shared components. The application supplies live data and executes commands.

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
    "references": ["item.secondary-actions.button-and-context", "principle.discoverability"],
    "reason": "Keep More because the context menu alone has no established touch entry point.",
    "alternative": "Use the context menu alone if all supported inputs can reach the commands."
  }
]
```

The access mode and command binding live in JSX alone. Every decision must reference at least one documented pattern or principle. The checker joins each record to its JSX element by ID. Changing the prose cannot change the UI. Changing the JSX to a context menu alone would invalidate the `button-and-context` reference. The [composition checks](composition-checks.md) catch that mismatch.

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

## What is bounded and repeatable

Rebuilding an accepted pair requires no new model proposal, and with pinned files, catalog, tools and bindings, static checks and React rendering produce repeatable results. The stronger design-system claim is **bounded selection**: every legal composition inside the tested option space renders through verified Amenus patterns, and independent authors given the same brief should land on consistent choices.

Measure that property via **selection agreement**: run multiple fresh author or LLM sessions independently on the same natural-language brief, compare per-decision agreement across runs, and score them against a pre-committed answer key (see the [collection management evaluation](evaluations/collection-management-eval.md#3-selection-agreement--a-priori-answer-key-deploymenthistory), where three fresh sessions agreed on 21 of 21 primary decisions and matched the answer key). This guarantee covers the tested option space only; requirements outside the catalog (such as responsive inline draw overflow with a trailing `More` menu) remain gaps until a reusable pattern is implemented and tested.

For example, an issue composer can contain a property group. The author selects which properties to expose. The group determines how editors wrap, how overflow works and how keyboard focus moves. The profile affects how much fits. None of those runtime adjustments needs another design decision from the model.

## How the system improves

Start with the [pattern index](patterns/README.md). Follow the [implementation loop](implementation-loop.md) to gather evidence, try one decision in two views and identify the smallest change that would make it reusable.

A missing precedent calls for better guidance. An invalid combination that passes validation calls for a tighter contract. A valid combination that loses an action on a narrow screen calls for a component fix and a regression test. Feed each finding back to its owner so the next application benefits from the same work.
