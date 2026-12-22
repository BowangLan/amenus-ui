# Checking a composition before it runs

**Proposed enforcement for the [design vision](vision.md).** These checks would run on paired `*.ui.tsx` and `*.decisions.json` files. The current `pnpm check:architecture` checks existing library conventions. It does not enforce this proposal.

## Define what an author can supply

Amenus engineers publish a versioned catalog of allowed component exports, prop types, legal child slots and decision rules. A script indexes the stable IDs in the pattern and principle guides. The checker uses this index to resolve references and the catalog to check JSX. The existing shadcn registry continues to distribute source files. A pattern guide can describe alternatives that have no implementation yet. Only entries with tested implementations are available to compose.

Application developers expose a typed binding interface for each view. For the [issue row](vision.md#one-choice-in-two-files), the app resolves the current issue, its title and its commands. A registered command carries a label, availability and application handler. The app retains responsibility for authorization and data changes.

A script provides the imports and typed function wrapper. A person or model fills in one JSX expression and the JSON records. Check the entire file against that wrapper, including imports and declarations. Editing the wrapper inside a composition is an error. Application logic and shared pattern implementations live in separately reviewed source files.

## Run the same checks locally and in CI

Parse source without executing it. Accept only explicitly supported syntax and options. Resolve imports to their actual exports. A name such as `RowActions` alone proves nothing about its implementation.

| Check                          | Accept                                                                                                                                                        | Reject                                                                                                                    |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| TSX syntax tree                | Approved component exports, literal values and direct reads of declared bindings                                                                              | Native tags, unregistered wrappers, dynamic imports, arbitrary expressions, inline functions, spreads and type assertions |
| Props and application bindings | TypeScript checks required props, value types and command signatures. A per-component allowlist limits which props authors may use                            | Unknown bindings, invalid variants, `className`, `style`, raw HTML, arbitrary render props and element overrides          |
| Composition                    | Check parent and child identities, slot order, counts and incompatible options against the catalog                                                            | A second actions slot in one row or a title outside an allowed parent                                                     |
| Decision records               | A JSON schema checks required fields and a nonempty list of pattern or principle IDs. Resolve every ID against the knowledge base                             | Unknown references, duplicate IDs, empty reasons and unrecognized fields                                                  |
| Cross-file consistency         | Match each required literal `decisionId` to one record in the paired file. Check the problem and cited pattern against the component and its selected options | Missing or orphaned records, reused IDs at different sites and contradictory pattern references                           |

Each record requires a unique `id` within its file, a known `problem`, a list of context facts, nonempty `references` and a `reason`. An `alternative` can explain when to reconsider the choice. Require literal values for options such as `access` that determine which pattern is selected. Data and commands can vary through bindings.

For this first scope, dynamic collections and conditional states belong to registered components fed by typed data. An author who needs another behavior requests a binding or pattern. The checker reports the file, location, decision ID when available and failed rule. An author or LLM can revise the pair and rerun the checks. CI blocks invalid pairs.

## Trace a failure

In the [worked example](patterns/secondary-actions.md), the catalog marks `RowActions` as a decision site for `item.secondary-actions`. It associates `button-and-context` with `item.secondary-actions.visible-menu` and `context-only` with `item.secondary-actions.context-menu`. The enclosing row and title use inherited defaults. They need no separate records for this example.

If an author changes only `access` to `context-only`, TypeScript can accept the value. The cross-file check should still report the mismatch.

```text
IssueRow.ui.tsx  RowActions  issues.row.secondary-actions
The selected access mode is context-only.
IssueRow.decisions.json cites item.secondary-actions.visible-menu.
Review the touch requirement and update the choice or the decision.
```

If a decision cites only a principle, the checker can confirm that the principle exists. A reviewer must judge whether the reason still holds. Turning every preference in a guide into a hard rule would lose the context that makes the guide useful.

## Verify what static checks cannot prove

- **Pattern maintainers** exercise each supported combination with keyboard, pointer and touch, long content, narrow containers and different profiles. Keep failures as fixtures alongside the implementation.
- **Application developers** test bindings with real data and check which item receives each action. A correct function signature cannot establish that Delete targets the right issue.
- **Design reviewers** compare the rationale with the actual workflow. If dropping touch support changes the best option, the guide should explain why. A passing schema check establishes only the parts it can verify.
