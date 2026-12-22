# Checking a composition before it runs

**Enforcement for the [design vision](vision.md).** Run `pnpm check:compositions` on paired `*.ui.tsx` and `*.decisions.json` files (or pass explicit file paths / directories). The checker validates syntax, allowed props, composition invariants, JSON decision records, knowledge-base references, and cross-file consistency without executing the composition.

## Define what an author can supply

Amenus publishes a typed catalog in `packages/ui/src/composition/catalog.ts` listing allowed component exports, prop allowlists, literal decision props, legal parent/child slots, slot counts, and cross-component invariants. `packages/ui/src/composition/knowledge.ts` indexes every stable problem ID, pattern ID, and principle ID directly from `docs/patterns/*.md`. Only patterns with tested implementations in the catalog are available to compose.

Application developers expose a typed binding interface for each view. For the [issue row](vision.md#one-choice-in-two-files), the app resolves the current issue, its title and its commands. For a full collection page, the app supplies a `CollectionBindings` object containing items, field definitions, filter facets, sort state, selection state, commands, detail data, and pagination state. The app retains responsibility for authorization and data changes.

Each composition file exports one function component taking `{ bindings }` and returning a single constrained JSX expression. Application logic and shared pattern implementations live in separately reviewed source files.

## Run the same checks locally and in CI

Parse source without executing it using the TypeScript AST. Accept only explicitly supported syntax and options. Resolve imports to approved Amenus pattern modules. A name such as `RowActions` alone proves nothing about its implementation.

| Check                           | Accept                                                                                                                                                                                                                                                                                                          | Reject                                                                                                                                                                                                                                  |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TSX syntax tree                 | Approved pattern exports, literal values (`string`, `number`, `boolean`) and direct property reads of `bindings` (e.g. `bindings.items`)                                                                                                                                                                        | Native HTML tags, unregistered wrappers, dynamic imports, arbitrary expressions, inline functions, loops, ternaries, spreads and type assertions                                                                                        |
| Props and application bindings  | Allowed prop names from the catalog; literal values on decision-determining props; TypeScript checks value types and command signatures                                                                                                                                                                         | Unknown props, invalid variants, `className`, `style`, `dangerouslySetInnerHTML`, raw HTML, arbitrary render props and element overrides                                                                                                |
| Composition                     | Valid parent/child slot identities, slot counts, required bindings per mode, and catalog `parent`/`requires` pattern dependencies                                                                                                                                                                               | A second `RowActions` in one presentation, or any unmet catalog `parent`/`requires` dependency (e.g., `column-header` sort on `list`/`cards`, `expanded-row` on `cards`, `headerBehavior` outside `table`, `grouping` outside `list`)   |
| Decision records                | JSON array where each object has unique `id`, known `problem`, non-empty `context[]`, non-empty `references[]` resolving to indexed IDs, non-empty `reason`, optional `parent` (naming another record in the same file), optional `alternative`, and optional `gap` (short description of an unmet requirement) | Unknown IDs, duplicate IDs, unknown or cyclic `parent`, empty context/reason/gap, unrecognized fields, malformed JSON                                                                                                                   |
| Inherited context & eligibility | Optional `<Name>.context.json` (or ancestor `app.context.json`) with typed `inputs`, `conventions`, `containerRole`, `density`, `dataShape`, and `extends` (child wins on merge); catalog eligibility rules and context-backed props (such as `density`) evaluated against resolved context                     | Unknown fields, invalid enum values, cyclic `extends`, an option forbidden by resolved context (e.g., `context-only` with `touch`, or `hierarchy.tree` with `dataShape: "flat"`), or an undocumented departure from inherited `density` |
| Cross-file consistency          | Every site departing from its problem's catalog default has a matching `decisionId` and JSON record citing `<problem>.<prop>`; default sites need no `decisionId` or record                                                                                                                                     | Departing from a default without a `decisionId`/record, missing or orphaned records, reused IDs at different sites, or citing a conflicting pattern ID                                                                                  |

## CLI usage

```sh
# Check all composition pairs in the repository
pnpm check:compositions

# Check a specific file or directory
pnpm check:compositions path/to/CustomersPage.ui.tsx
pnpm check:compositions path/to/compositions/

# Print structured JSON diagnostics
pnpm check:compositions --json path/to/CustomersPage.ui.tsx
```

## Trace a failure

In the [worked example](patterns/secondary-actions.md), the catalog marks `RowActions` as a decision site for `item.secondary-actions`. Every pattern ID derives directly from the JSX prop literal (`<problem>.<prop>`), so `button-and-context` derives `item.secondary-actions.button-and-context` and `context-only` derives `item.secondary-actions.context-only`.

If an author changes only `access` to `context-only`, TypeScript accepts the value. `pnpm check:compositions` reports the mismatch immediately:

```text
IssueRow.ui.tsx:5:5  RowActions  issues.row.secondary-actions
  [cross-file/pattern-mismatch] Selected access="context-only" maps to pattern "item.secondary-actions.context-only", which is not cited in IssueRow.decisions.json.
  Record "issues.row.secondary-actions" cites conflicting pattern "item.secondary-actions.button-and-context".
  Review the product constraints and update either the JSX prop or the decision record.
```

If a decision cites only a principle, the checker confirms that the principle exists, and still requires the matching pattern ID at every mapped decision site. A human reviewer still judges whether the rationale genuinely matches the product requirements.

## Pattern gap reporting

The composition vocabulary is closed: authors cannot escape into native HTML or custom CSS when no approach fits a requirement. Instead, they pick the nearest supported option and add `"gap": "<what is unmet>"` to its decision record (attaching a `decisionId` even if the nearest option is the problem's default). `pnpm check:compositions` lists every recorded gap and prints the total gap count in both text and `--json` output without failing the check, giving maintainers a structured backlog of missing patterns.

## Verify what static checks cannot prove

- **Pattern maintainers** exercise each supported combination with keyboard, pointer and touch, long content, narrow containers and different profiles. Keep failures as fixtures alongside the implementation.
- **Application developers** test bindings with real data and check which item receives each action. A correct function signature cannot establish that Delete targets the right issue.
- **Design reviewers** compare the rationale with the actual workflow. If dropping touch support changes the best option, the guide should explain why. A passing schema check establishes only the parts it can verify.
