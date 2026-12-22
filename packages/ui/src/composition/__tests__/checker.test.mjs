import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import test from "node:test"
import { computeVisibleViewCount } from "../../patterns/bindings.ts"
import { computeNodeCheckState, filterTreeNodes } from "../../patterns/tree-helpers.ts"
import {
  checkCompositionPair,
  indexPatternKnowledge,
  loadCompositionContext,
  verifyCatalogAgainstKnowledge,
} from "../index.ts"

const knowledge = indexPatternKnowledge()

const VALID_ISSUE_ROW_UI = `
import { CollectionRow, RowActions, RowTitle } from "@amenus/ui/patterns/collection"

export function IssueRow({ bindings }: { bindings: Record<string, unknown> }) {
  return (
    <CollectionRow item={bindings.issue}>
      <RowTitle text={bindings.issueTitle} />
      <RowActions
        decisionId="issues.row.secondary-actions"
        access="button-and-context"
        commands={bindings.issueCommands}
      />
    </CollectionRow>
  )
}
`

const VALID_ISSUE_ROW_DECISIONS = JSON.stringify(
  [
    {
      id: "issues.row.secondary-actions",
      problem: "item.secondary-actions",
      context: ["Dense issue list", "Existing context menu", "Touch support required"],
      references: ["item.secondary-actions.button-and-context", "principle.discoverability"],
      reason: "Keep More because the context menu alone has no established touch entry point.",
      alternative: "Use context-only if all supported inputs can reach the commands.",
    },
  ],
  null,
  2,
)

const VALID_FULL_PAGE_UI = `
import {
  CollectionDetail,
  CollectionHeader,
  CollectionNarrowing,
  CollectionPagination,
  CollectionPresentation,
  CollectionSelection,
  CollectionSort,
  CollectionToolbar,
  CollectionView,
  RowActions,
} from "@amenus/ui/patterns/collection"

export function CustomersPage({ bindings }: { bindings: Record<string, unknown> }) {
  return (
    <CollectionView surface="card">
      <CollectionHeader
        title="Customers"
        description="Accounts with an active or trial subscription."
        primaryAction={bindings.createCustomer}
      />
      <CollectionToolbar>
        <CollectionNarrowing
          decisionId="customers.narrowing"
          mode="visible-controls"
          search={bindings.search}
          filters={bindings.filters}
        />
        <CollectionSort
          decisionId="customers.sort"
          placement="column-header"
          sort={bindings.sort}
        />
      </CollectionToolbar>
      <CollectionSelection
        decisionId="customers.selection"
        mode="selection-toolbar"
        selection={bindings.selection}
        commands={bindings.batchCommands}
        rowActionBehavior="disable"
      />
      <CollectionPresentation
        decisionId="customers.presentation"
        layout="table"
        density="default"
        items={bindings.items}
        fields={bindings.fields}
        empty={bindings.empty}
      >
        <RowActions
          decisionId="customers.row-actions"
          access="visible-menu"
          commands={bindings.rowCommands}
        />
      </CollectionPresentation>
      <CollectionDetail
        decisionId="customers.detail"
        presentation="sheet"
        detail={bindings.detail}
      />
      <CollectionPagination
        decisionId="customers.pagination"
        mode="page-controls"
        pagination={bindings.pagination}
      />
    </CollectionView>
  )
}
`

const VALID_FULL_PAGE_DECISIONS = JSON.stringify(
  [
    {
      id: "customers.narrowing",
      problem: "collection.narrowing",
      context: ["Two frequently changed facets: plan and status", "Desktop admin directory"],
      references: ["collection.narrowing.visible-controls", "principle.discoverability"],
      reason: "Inline pickers keep both high-frequency facets visible without opening a menu.",
    },
    {
      id: "customers.sort",
      problem: "collection.sorting",
      context: ["Table displays every sortable attribute as a column"],
      references: ["collection.sorting.column-header"],
      reason: "Column header sorting lets operators sort directly on Seats and Revenue.",
    },
    {
      id: "customers.selection",
      problem: "collection.multi-selection",
      context: ["Batch export and pause actions apply to multiple accounts"],
      references: ["collection.multi-selection.selection-toolbar", "principle.reversible-safety"],
      reason: "A dedicated batch toolbar surfaces exact count and disables single-row actions.",
    },
    {
      id: "customers.presentation",
      problem: "collection.presentation",
      context: ["Operators compare plan, status, seats, and revenue across records"],
      references: ["collection.presentation.table"],
      reason: "An aligned table supports vertical comparison of numeric columns.",
    },
    {
      id: "customers.row-actions",
      problem: "item.secondary-actions",
      context: [
        "Copy email and View invoices must be keyboard and touch accessible",
        "No context menu convention",
      ],
      references: ["item.secondary-actions.visible-menu", "principle.input-parity"],
      reason: "A visible More button exposes row commands cleanly without right-click reliance.",
    },
    {
      id: "customers.detail",
      problem: "collection.detail-opening",
      context: ["Wide billing table with medium-depth account history"],
      references: ["collection.detail-opening.sheet", "principle.context-preservation"],
      reason: "A slide-over sheet keeps the wide table uncramped while preserving scroll context.",
    },
    {
      id: "customers.pagination",
      problem: "collection.result-navigation",
      context: ["Hundreds of customer accounts needing deterministic page jumps"],
      references: ["collection.result-navigation.page-controls"],
      reason: "Numbered page controls show range bounds and support direct page navigation.",
    },
  ],
  null,
  2,
)

test("knowledge base indexes all collection, detail-page, tree, and child problems, patterns, and principles in sync with catalog", () => {
  assert.equal(knowledge.problems.size, 12)
  assert.ok(knowledge.problems.has("hierarchy.tree"))
  assert.ok(knowledge.patterns.has("hierarchy.tree.outline"))
  assert.ok(knowledge.patterns.has("hierarchy.tree.tree-table"))
  assert.ok(knowledge.patterns.has("hierarchy.tree.checkable"))
  assert.ok(knowledge.problems.has("page.detail"))
  assert.ok(knowledge.problems.has("detail.section-separation"))
  assert.ok(knowledge.patterns.has("page.detail.basic"))
  assert.ok(knowledge.patterns.has("page.detail.two-column"))
  assert.ok(knowledge.patterns.has("page.detail.tabbed"))
  assert.ok(knowledge.patterns.has("page.detail.stepped"))
  assert.ok(knowledge.patterns.has("detail.section-separation.dividers"))
  assert.ok(knowledge.patterns.has("detail.section-separation.cards"))
  assert.ok(knowledge.problems.has("table.header-behavior"))
  assert.ok(knowledge.problems.has("list.grouping"))
  assert.ok(knowledge.patterns.has("table.header-behavior.scrolling"))
  assert.ok(knowledge.patterns.has("table.header-behavior.sticky"))
  assert.ok(knowledge.patterns.has("list.grouping.none"))
  assert.ok(knowledge.patterns.has("list.grouping.collapsible"))
  assert.ok(knowledge.principles.has("principle.discoverability"))
  assert.ok(knowledge.principles.has("principle.input-parity"))
  assert.ok(knowledge.patterns.has("item.secondary-actions.visible-menu"))
  assert.ok(knowledge.patterns.has("item.secondary-actions.button-and-context"))
  assert.ok(knowledge.patterns.has("item.secondary-actions.context-only"))
  assert.deepEqual(verifyCatalogAgainstKnowledge(knowledge), [])
})

test("accepts valid PR #5 IssueRow pair and valid full 7-area CustomersPage pair", () => {
  const rowRes = checkCompositionPair({
    uiPath: "IssueRow.ui.tsx",
    uiSource: VALID_ISSUE_ROW_UI,
    decisionsSource: VALID_ISSUE_ROW_DECISIONS,
    knowledge,
  })
  assert.equal(rowRes.ok, true, JSON.stringify(rowRes.diagnostics, null, 2))

  const pageRes = checkCompositionPair({
    uiPath: "CustomersPage.ui.tsx",
    uiSource: VALID_FULL_PAGE_UI,
    decisionsSource: VALID_FULL_PAGE_DECISIONS,
    knowledge,
  })
  assert.equal(pageRes.ok, true, JSON.stringify(pageRes.diagnostics, null, 2))
  assert.equal(pageRes.decisionCount, 7)
})

test("catches PR #5 traced failure when JSX switches to context-only without updating decision", () => {
  const mutatedUi = VALID_ISSUE_ROW_UI.replace(
    'access="button-and-context"',
    'access="context-only"',
  )
  const res = checkCompositionPair({
    uiPath: "IssueRow.ui.tsx",
    uiSource: mutatedUi,
    decisionsSource: VALID_ISSUE_ROW_DECISIONS,
    knowledge,
  })
  assert.equal(res.ok, false)
  assert.ok(res.diagnostics.some((d) => d.code === "cross-file/pattern-mismatch"))
  assert.match(res.diagnostics[0].message, /item\.secondary-actions\.context-only/)
  assert.match(res.diagnostics[0].message, /item\.secondary-actions\.button-and-context/)
})

test("rejects native HTML tags, className, style, spreads, inline functions, and unapproved imports", () => {
  const badUi = `
import { CollectionRow, RowActions, RowTitle } from "@amenus/ui/patterns/collection"
import { Button } from "@amenus/ui/components/button"

export function BadRow({ bindings }: { bindings: Record<string, unknown> }) {
  return (
    <CollectionRow item={bindings.issue} className="p-4" style={{ color: "red" }} {...bindings}>
      <div>
        <RowTitle text={bindings.issueTitle} />
        <Button onClick={() => {}} />
      </div>
      <RowActions
        decisionId="issues.row.secondary-actions"
        access="button-and-context"
        commands={bindings.issueCommands}
      />
    </CollectionRow>
  )
}
`
  const res = checkCompositionPair({
    uiPath: "BadRow.ui.tsx",
    uiSource: badUi,
    decisionsSource: VALID_ISSUE_ROW_DECISIONS,
    knowledge,
  })
  assert.equal(res.ok, false)
  const codes = new Set(res.diagnostics.map((d) => d.code))
  assert.ok(codes.has("import/unapproved-module"))
  assert.ok(codes.has("props/forbidden-prop"))
  assert.ok(codes.has("jsx/spread-attribute"))
  assert.ok(codes.has("jsx/native-tag"))
})

test("enforces all four layout parent/requires rules generically via catalog data", () => {
  const listWithColumnSort = VALID_FULL_PAGE_UI.replace('layout="table"', 'layout="list"')
  const listDecisions = VALID_FULL_PAGE_DECISIONS.replace(
    "collection.presentation.table",
    "collection.presentation.list",
  )
  const res1 = checkCompositionPair({
    uiPath: "BadSort.ui.tsx",
    uiSource: listWithColumnSort,
    decisionsSource: listDecisions,
    knowledge,
  })
  assert.equal(res1.ok, false)
  assert.ok(
    res1.diagnostics.some(
      (d) =>
        d.code === "composition/unmet-pattern-requirement" &&
        d.message.includes("collection.presentation.table"),
    ),
  )

  const cardsWithExpanded = VALID_FULL_PAGE_UI.replace('layout="table"', 'layout="cards"')
    .replace('placement="column-header"', 'placement="separate-control"')
    .replace('presentation="sheet"', 'presentation="expanded-row"')
  const cardsDecisions = VALID_FULL_PAGE_DECISIONS.replace(
    "collection.presentation.table",
    "collection.presentation.cards",
  )
    .replace("collection.sorting.column-header", "collection.sorting.separate-control")
    .replace("collection.detail-opening.sheet", "collection.detail-opening.expanded-row")
  const res2 = checkCompositionPair({
    uiPath: "BadDetail.ui.tsx",
    uiSource: cardsWithExpanded,
    decisionsSource: cardsDecisions,
    knowledge,
  })
  assert.equal(res2.ok, false)
  assert.ok(
    res2.diagnostics.some(
      (d) =>
        d.code === "composition/unmet-pattern-requirement" &&
        d.message.includes("collection.presentation.table") &&
        d.message.includes("collection.presentation.list"),
    ),
  )

  const listWithStickyHeader = `
import { CollectionPresentation, CollectionView } from "@amenus/ui/patterns/collection"

export function BadHeader({ bindings }: { bindings: Record<string, unknown> }) {
  return (
    <CollectionView>
      <CollectionPresentation
        decisionId="items.presentation"
        layout="list"
        headerBehavior="sticky"
        headerDecisionId="items.header"
        items={bindings.items}
        fields={bindings.fields}
      />
    </CollectionView>
  )
}
`
  const headerDecisions = JSON.stringify([
    {
      id: "items.presentation",
      problem: "collection.presentation",
      context: ["List"],
      references: ["collection.presentation.list"],
      reason: "List.",
    },
    {
      id: "items.header",
      problem: "table.header-behavior",
      context: ["Sticky"],
      references: ["table.header-behavior.sticky"],
      reason: "Sticky.",
    },
  ])
  const res3 = checkCompositionPair({
    uiPath: "BadHeader.ui.tsx",
    uiSource: listWithStickyHeader,
    decisionsSource: headerDecisions,
    knowledge,
  })
  assert.equal(res3.ok, false)
  assert.ok(
    res3.diagnostics.some(
      (d) =>
        d.code === "composition/unmet-pattern-requirement" &&
        d.message.includes("table.header-behavior") &&
        d.message.includes("collection.presentation.table"),
    ),
  )

  const tableWithGrouping = `
import { CollectionPresentation, CollectionView } from "@amenus/ui/patterns/collection"

export function BadGrouping({ bindings }: { bindings: Record<string, unknown> }) {
  return (
    <CollectionView>
      <CollectionPresentation
        layout="table"
        grouping="collapsible"
        groupingDecisionId="items.grouping"
        groups={bindings.groups}
        items={bindings.items}
        fields={bindings.fields}
      />
    </CollectionView>
  )
}
`
  const groupingDecisions = JSON.stringify([
    {
      id: "items.grouping",
      problem: "list.grouping",
      context: ["Grouped"],
      references: ["list.grouping.collapsible"],
      reason: "Grouped.",
    },
  ])
  const res4 = checkCompositionPair({
    uiPath: "BadGrouping.ui.tsx",
    uiSource: tableWithGrouping,
    decisionsSource: groupingDecisions,
    knowledge,
  })
  assert.equal(res4.ok, false)
  assert.ok(
    res4.diagnostics.some(
      (d) =>
        d.code === "composition/unmet-pattern-requirement" &&
        d.message.includes("list.grouping") &&
        d.message.includes("collection.presentation.list"),
    ),
  )
})

test("rejects orphaned decisions, missing decisions, unknown references, and principle-only references", () => {
  const principleOnly = JSON.stringify([
    {
      id: "issues.row.secondary-actions",
      problem: "item.secondary-actions",
      context: ["Touch required"],
      references: ["principle.discoverability"],
      reason: "Visible trigger.",
    },
    {
      id: "orphan.id",
      problem: "collection.sorting",
      context: ["Extra record"],
      references: ["collection.sorting.none", "nonexistent.pattern"],
      reason: "Unused.",
    },
  ])
  const res = checkCompositionPair({
    uiPath: "IssueRow.ui.tsx",
    uiSource: VALID_ISSUE_ROW_UI,
    decisionsSource: principleOnly,
    knowledge,
  })
  assert.equal(res.ok, false)
  const codes = new Set(res.diagnostics.map((d) => d.code))
  assert.ok(codes.has("cross-file/pattern-mismatch"))
  assert.ok(codes.has("cross-file/orphaned-decision"))
  assert.ok(codes.has("decisions/unknown-reference"))
})

test("rejects mode-specific binding errors and duplicate slots", () => {
  const badSelection = VALID_FULL_PAGE_UI.replace("commands={bindings.batchCommands}", "").replace(
    'placement="column-header"',
    'placement="none"',
  )
  const badDecisions = VALID_FULL_PAGE_DECISIONS.replace(
    "collection.sorting.column-header",
    "collection.sorting.none",
  )
  const res = checkCompositionPair({
    uiPath: "BadBindings.ui.tsx",
    uiSource: badSelection,
    decisionsSource: badDecisions,
    knowledge,
  })
  assert.equal(res.ok, false)
  const codes = new Set(res.diagnostics.map((d) => d.code))
  assert.ok(codes.has("composition/missing-mode-binding"))
  assert.ok(codes.has("composition/forbidden-mode-binding"))
})

test("rejects touch + context-only and touch + reveal-on-hover via catalog eligibility rules", () => {
  const touchContext = JSON.stringify({
    inputs: ["pointer", "keyboard", "touch"],
    conventions: ["context-menu"],
    containerRole: "full-page",
  })

  const contextOnlyUi = VALID_ISSUE_ROW_UI.replace(
    'access="button-and-context"',
    'access="context-only"',
  )
  const contextOnlyDecisions = JSON.stringify([
    {
      id: "issues.row.secondary-actions",
      problem: "item.secondary-actions",
      context: ["Long titles"],
      references: ["item.secondary-actions.context-only"],
      reason: "Omit button.",
    },
  ])
  const res1 = checkCompositionPair({
    uiPath: "IssueRow.ui.tsx",
    uiSource: contextOnlyUi,
    decisionsSource: contextOnlyDecisions,
    contextSource: touchContext,
    knowledge,
  })
  assert.equal(res1.ok, false)
  assert.ok(res1.diagnostics.some((d) => d.code === "context/ineligible-option"))
  assert.match(res1.diagnostics[0].message, /context field "inputs"/)

  const revealUi = VALID_ISSUE_ROW_UI.replace(
    'access="button-and-context"',
    'access="reveal-on-hover"',
  )
  const revealDecisions = JSON.stringify([
    {
      id: "issues.row.secondary-actions",
      problem: "item.secondary-actions",
      context: ["Quiet rows"],
      references: ["item.secondary-actions.reveal-on-hover"],
      reason: "Reveal on hover.",
    },
  ])
  const res2 = checkCompositionPair({
    uiPath: "IssueRow.ui.tsx",
    uiSource: revealUi,
    decisionsSource: revealDecisions,
    contextSource: touchContext,
    knowledge,
  })
  assert.equal(res2.ok, false)
  assert.ok(res2.diagnostics.some((d) => d.code === "context/ineligible-option"))
  assert.match(res2.diagnostics[0].message, /context field "inputs"/)

  // Desktop-only with context-menu convention passes
  const desktopContext = JSON.stringify({
    inputs: ["pointer", "keyboard"],
    conventions: ["context-menu"],
    containerRole: "full-page",
  })
  const res3 = checkCompositionPair({
    uiPath: "IssueRow.ui.tsx",
    uiSource: contextOnlyUi,
    decisionsSource: contextOnlyDecisions,
    contextSource: desktopContext,
    knowledge,
  })
  assert.equal(res3.ok, true, JSON.stringify(res3.diagnostics, null, 2))
})

test("rejects unknown or cyclic parent references on decision records", () => {
  const unknownParent = JSON.stringify([
    {
      id: "issues.row.secondary-actions",
      problem: "item.secondary-actions",
      parent: "missing.parent",
      context: ["Existing context menu"],
      references: ["item.secondary-actions.button-and-context"],
      reason: "Keep both triggers.",
    },
  ])
  const res1 = checkCompositionPair({
    uiPath: "IssueRow.ui.tsx",
    uiSource: VALID_ISSUE_ROW_UI,
    decisionsSource: unknownParent,
    knowledge,
  })
  assert.equal(res1.ok, false)
  assert.ok(res1.diagnostics.some((d) => d.code === "decisions/unknown-parent"))

  const cyclicDecisions = JSON.stringify([
    {
      id: "customers.presentation",
      problem: "collection.presentation",
      parent: "customers.sort",
      context: ["Need table"],
      references: ["collection.presentation.table"],
      reason: "Table.",
    },
    {
      id: "customers.sort",
      problem: "collection.sorting",
      parent: "customers.presentation",
      context: ["Sort headers"],
      references: ["collection.sorting.column-header"],
      reason: "Headers.",
    },
  ])
  const minimalUi = `
import { CollectionPresentation, CollectionSort, CollectionToolbar, CollectionView } from "@amenus/ui/patterns/collection"

export function CyclicPage({ bindings }: { bindings: Record<string, unknown> }) {
  return (
    <CollectionView>
      <CollectionToolbar>
        <CollectionSort decisionId="customers.sort" placement="column-header" sort={bindings.sort} />
      </CollectionToolbar>
      <CollectionPresentation decisionId="customers.presentation" layout="table" items={bindings.items} fields={bindings.fields} />
    </CollectionView>
  )
}
`
  const res2 = checkCompositionPair({
    uiPath: "CyclicPage.ui.tsx",
    uiSource: minimalUi,
    decisionsSource: cyclicDecisions,
    knowledge,
  })
  assert.equal(res2.ok, false)
  assert.ok(res2.diagnostics.some((d) => d.code === "decisions/cyclic-parent"))
})

test("allows default sites without decisionId/record and rejects departures without decisionId", () => {
  const allDefaultsUi = `
import {
  CollectionDetail,
  CollectionNarrowing,
  CollectionPagination,
  CollectionPresentation,
  CollectionSelection,
  CollectionSort,
  CollectionToolbar,
  CollectionView,
  RowActions,
} from "@amenus/ui/patterns/collection"

export function DefaultsOnly({ bindings }: { bindings: Record<string, unknown> }) {
  return (
    <CollectionView>
      <CollectionToolbar>
        <CollectionNarrowing mode="visible-controls" search={bindings.search} filters={bindings.filters} />
        <CollectionSort placement="column-header" sort={bindings.sort} />
      </CollectionToolbar>
      <CollectionSelection mode="none" />
      <CollectionPresentation layout="table" items={bindings.items} fields={bindings.fields}>
        <RowActions access="visible-menu" commands={bindings.rowCommands} />
      </CollectionPresentation>
      <CollectionDetail presentation="sheet" detail={bindings.detail} />
      <CollectionPagination mode="page-controls" pagination={bindings.pagination} />
    </CollectionView>
  )
}
`
  const okDefaults = checkCompositionPair({
    uiPath: "DefaultsOnly.ui.tsx",
    uiSource: allDefaultsUi,
    knowledge,
  })
  assert.equal(okDefaults.ok, true, JSON.stringify(okDefaults.diagnostics, null, 2))

  const undocumentedDeparture = allDefaultsUi
    .replace('layout="table"', 'layout="list"')
    .replace('placement="column-header"', 'placement="separate-control"')
  const badDeparture = checkCompositionPair({
    uiPath: "DefaultsOnly.ui.tsx",
    uiSource: undocumentedDeparture,
    knowledge,
  })
  assert.equal(badDeparture.ok, false)
  assert.ok(
    badDeparture.diagnostics.some((d) => d.code === "cross-file/missing-decision-for-departure"),
  )
})

test("merges inherited context files via extends (child wins) and enforces conventions eligibility", () => {
  const transferContextPath = resolve(
    process.cwd(),
    "apps/studio/src/compositions/TransferMonitor.context.json",
  )
  const resolved = loadCompositionContext({
    contextPath: transferContextPath,
    rootDir: process.cwd(),
  })
  assert.equal(resolved.diagnostics.length, 0, JSON.stringify(resolved.diagnostics, null, 2))
  assert.deepEqual(resolved.context.inputs, ["pointer", "keyboard"])
  assert.deepEqual(resolved.context.conventions, ["context-menu"])
  assert.equal(resolved.context.containerRole, "full-page")

  const noConventionContext = JSON.stringify({
    inputs: ["pointer", "keyboard"],
    conventions: [],
    containerRole: "full-page",
  })
  const contextOnlyUi = VALID_ISSUE_ROW_UI.replace(
    'access="button-and-context"',
    'access="context-only"',
  )
  const contextOnlyDecisions = JSON.stringify([
    {
      id: "issues.row.secondary-actions",
      problem: "item.secondary-actions",
      context: ["Long titles"],
      references: ["item.secondary-actions.context-only"],
      reason: "Omit button.",
    },
  ])
  const res = checkCompositionPair({
    uiPath: "IssueRow.ui.tsx",
    uiSource: contextOnlyUi,
    decisionsSource: contextOnlyDecisions,
    contextSource: noConventionContext,
    knowledge,
  })
  assert.equal(res.ok, false)
  assert.ok(res.diagnostics.some((d) => d.code === "context/ineligible-option"))
  assert.match(res.diagnostics[0].message, /context field "conventions"/)
})

test("lists gap markers with a count without failing the composition check", () => {
  const uiWithGap = `
import {
  CollectionNarrowing,
  CollectionPresentation,
  CollectionToolbar,
  CollectionView,
} from "@amenus/ui/patterns/collection"

export function TournamentMatches({ bindings }: { bindings: Record<string, unknown> }) {
  return (
    <CollectionView>
      <CollectionToolbar>
        <CollectionNarrowing
          decisionId="tournament.narrowing"
          mode="visible-controls"
          search={bindings.search}
          filters={bindings.filters}
          views={bindings.views}
        />
      </CollectionToolbar>
      <CollectionPresentation layout="table" items={bindings.items} fields={bindings.fields} />
    </CollectionView>
  )
}
`
  const decisionsWithGap = JSON.stringify([
    {
      id: "tournament.narrowing",
      problem: "collection.narrowing",
      context: [
        "Live tournament dashboard lists 5-10 active draws inline with a trailing More button",
      ],
      references: ["collection.narrowing.visible-controls"],
      reason:
        "Nearest supported narrowing mode; views binding renders tabs without an inline overflow button.",
      gap: "No narrowing approach renders 5-10 inline view/draw tabs with a trailing More overflow menu.",
    },
  ])

  const res = checkCompositionPair({
    uiPath: "TournamentMatches.ui.tsx",
    uiSource: uiWithGap,
    decisionsSource: decisionsWithGap,
    knowledge,
  })
  assert.equal(res.ok, true, JSON.stringify(res.diagnostics, null, 2))
  assert.equal(res.gaps.length, 1)
  assert.equal(res.gaps[0].decisionId, "tournament.narrowing")
  assert.equal(res.gaps[0].problem, "collection.narrowing")
  assert.match(res.gaps[0].description, /More overflow menu/)

  // Blank gap string is rejected
  const emptyGapRes = checkCompositionPair({
    uiPath: "TournamentMatches.ui.tsx",
    uiSource: uiWithGap,
    decisionsSource: decisionsWithGap.replace(
      "No narrowing approach renders 5-10 inline view/draw tabs with a trailing More overflow menu.",
      "   ",
    ),
    knowledge,
  })
  assert.equal(emptyGapRes.ok, false)
  assert.ok(emptyGapRes.diagnostics.some((d) => d.code === "decisions/invalid-gap"))

  // CLI lists the gap and prints the count while exiting 0
  const dir = mkdtempSync(join(tmpdir(), "amenus-gap-test-"))
  try {
    const uiFile = join(dir, "TournamentMatches.ui.tsx")
    const decisionsFile = join(dir, "TournamentMatches.decisions.json")
    writeFileSync(uiFile, uiWithGap, "utf8")
    writeFileSync(decisionsFile, decisionsWithGap, "utf8")
    const output = execFileSync(
      process.execPath,
      [
        "--experimental-strip-types",
        resolve(process.cwd(), "scripts/check-compositions.mjs"),
        uiFile,
      ],
      { encoding: "utf8" },
    )
    assert.match(output, /1 gap/)
    assert.match(output, /Pattern gaps \(1\):/)
    assert.match(output, /tournament\.narrowing/)
    assert.match(output, /More overflow menu/)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test("resolves collection.sorting default from parent presentation (table -> column-header, list/cards -> separate-control)", () => {
  const listWithDefaultSort = `
import {
  CollectionPresentation,
  CollectionSort,
  CollectionToolbar,
  CollectionView,
} from "@amenus/ui/patterns/collection"

export function ListDefaultSort({ bindings }: { bindings: Record<string, unknown> }) {
  return (
    <CollectionView>
      <CollectionToolbar>
        <CollectionSort placement="separate-control" sort={bindings.sort} />
      </CollectionToolbar>
      <CollectionPresentation decisionId="items.presentation" layout="list" items={bindings.items} fields={bindings.fields} />
    </CollectionView>
  )
}
`
  const listDecisions = JSON.stringify([
    {
      id: "items.presentation",
      problem: "collection.presentation",
      context: ["Title scanning dominates"],
      references: ["collection.presentation.list"],
      reason: "List layout.",
    },
  ])
  const okList = checkCompositionPair({
    uiPath: "ListDefaultSort.ui.tsx",
    uiSource: listWithDefaultSort,
    decisionsSource: listDecisions,
    knowledge,
  })
  assert.equal(okList.ok, true, JSON.stringify(okList.diagnostics, null, 2))

  // Departing from list's parent default ("separate-control") to "none" without decisionId fails
  const listWithUndocumentedNone = listWithDefaultSort.replace(
    'placement="separate-control" sort={bindings.sort}',
    'placement="none"',
  )
  const badList = checkCompositionPair({
    uiPath: "ListDefaultSort.ui.tsx",
    uiSource: listWithUndocumentedNone,
    decisionsSource: listDecisions,
    knowledge,
  })
  assert.equal(badList.ok, false)
  assert.ok(
    badList.diagnostics.some(
      (d) =>
        d.code === "cross-file/missing-decision-for-departure" &&
        d.message.includes('default "separate-control"'),
    ),
  )
})

test("enforces density from typed context and requires a record when departing from it", () => {
  const defaultDensityContext = JSON.stringify({
    inputs: ["pointer", "keyboard", "touch"],
    conventions: [],
    containerRole: "full-page",
    density: "default",
  })
  const compactDensityContext = JSON.stringify({
    inputs: ["pointer", "keyboard"],
    conventions: [],
    containerRole: "full-page",
    density: "compact",
  })
  const compactTableNoRecord = `
import { CollectionPresentation, CollectionView } from "@amenus/ui/patterns/collection"

export function CompactTable({ bindings }: { bindings: Record<string, unknown> }) {
  return (
    <CollectionView>
      <CollectionPresentation layout="table" density="compact" items={bindings.items} fields={bindings.fields} />
    </CollectionView>
  )
}
`
  // Compact table without record fails when context density is "default"
  const badDeparture = checkCompositionPair({
    uiPath: "CompactTable.ui.tsx",
    uiSource: compactTableNoRecord,
    contextSource: defaultDensityContext,
    knowledge,
  })
  assert.equal(badDeparture.ok, false)
  assert.ok(
    badDeparture.diagnostics.some(
      (d) =>
        d.code === "context/undocumented-departure" &&
        d.message.includes('context field "density" ("default")'),
    ),
  )

  // Compact table without record passes when inherited context density is "compact"
  const okInherited = checkCompositionPair({
    uiPath: "CompactTable.ui.tsx",
    uiSource: compactTableNoRecord,
    contextSource: compactDensityContext,
    knowledge,
  })
  assert.equal(okInherited.ok, true, JSON.stringify(okInherited.diagnostics, null, 2))

  // Compact table with a decisionId + record passes even when context density is "default"
  const documentedCompactUi = compactTableNoRecord.replace(
    'layout="table" density="compact"',
    'decisionId="compact.presentation" layout="table" density="compact"',
  )
  const documentedCompactDecisions = JSON.stringify([
    {
      id: "compact.presentation",
      problem: "collection.presentation",
      context: ["High-density monitoring view needs more visible rows than the app default"],
      references: ["collection.presentation.table", "principle.proportional-density"],
      reason: "Override app default density to compact for monitoring scan speed.",
    },
  ])
  const okDocumented = checkCompositionPair({
    uiPath: "CompactTable.ui.tsx",
    uiSource: documentedCompactUi,
    decisionsSource: documentedCompactDecisions,
    contextSource: defaultDensityContext,
    knowledge,
  })
  assert.equal(okDocumented.ok, true, JSON.stringify(okDocumented.diagnostics, null, 2))
})

test("enforces child use cases table.header-behavior and list.grouping defaults, records, and bindings", () => {
  const stickyNoRecord = `
import { CollectionPresentation, CollectionView } from "@amenus/ui/patterns/collection"

export function StickyTable({ bindings }: { bindings: Record<string, unknown> }) {
  return (
    <CollectionView>
      <CollectionPresentation layout="table" headerBehavior="sticky" items={bindings.items} fields={bindings.fields} />
    </CollectionView>
  )
}
`
  const badSticky = checkCompositionPair({
    uiPath: "StickyTable.ui.tsx",
    uiSource: stickyNoRecord,
    knowledge,
  })
  assert.equal(badSticky.ok, false)
  assert.ok(
    badSticky.diagnostics.some(
      (d) =>
        d.code === "cross-file/missing-decision-for-departure" &&
        d.message.includes("table.header-behavior"),
    ),
  )

  const groupedNoRecord = `
import { CollectionPresentation, CollectionView } from "@amenus/ui/patterns/collection"

export function GroupedList({ bindings }: { bindings: Record<string, unknown> }) {
  return (
    <CollectionView>
      <CollectionPresentation
        decisionId="items.presentation"
        layout="list"
        grouping="collapsible"
        items={bindings.items}
        fields={bindings.fields}
      />
    </CollectionView>
  )
}
`
  const groupedDecisions = JSON.stringify([
    {
      id: "items.presentation",
      problem: "collection.presentation",
      context: ["Grouped list"],
      references: ["collection.presentation.list"],
      reason: "List layout.",
    },
  ])
  const badGrouped = checkCompositionPair({
    uiPath: "GroupedList.ui.tsx",
    uiSource: groupedNoRecord,
    decisionsSource: groupedDecisions,
    knowledge,
  })
  assert.equal(badGrouped.ok, false)
  const codes = new Set(badGrouped.diagnostics.map((d) => d.code))
  assert.ok(codes.has("cross-file/missing-decision-for-departure"))
  assert.ok(codes.has("composition/missing-mode-binding"))
})

test("computeVisibleViewCount keeps all inline tabs when they fit and reserves More width on overflow", () => {
  // 3 short tabs fit comfortably in 400px -> no More button needed
  assert.equal(
    computeVisibleViewCount({
      containerWidth: 400,
      itemWidths: [80, 90, 95],
      moreButtonWidth: 80,
      gap: 6,
    }),
    3,
  )

  // 8 active draw tabs (80px each) in 500px -> reserves 80px More + 6px gap (414px budget) -> 4 inline + 4 in More
  assert.equal(
    computeVisibleViewCount({
      containerWidth: 500,
      itemWidths: [80, 80, 80, 80, 80, 80, 80, 80],
      moreButtonWidth: 80,
      gap: 6,
    }),
    4,
  )

  // Narrow mobile width still keeps at least 1 inline tab and collapses the rest into More
  assert.equal(
    computeVisibleViewCount({
      containerWidth: 140,
      itemWidths: [90, 90, 90, 90],
      moreButtonWidth: 80,
      gap: 6,
    }),
    1,
  )

  // Unmeasured container (0 width) returns all items safely
  assert.equal(
    computeVisibleViewCount({
      containerWidth: 0,
      itemWidths: [80, 80, 80],
      moreButtonWidth: 80,
    }),
    3,
  )
})

test("accepts valid DetailPage layouts and enforces page.detail child slot, separation, and CollectionDetail hosting rules", () => {
  // Default basic DetailPage needs 0 decision records
  const basicDefaultUi = `
import { DetailHeader, DetailPage, DetailProperties, DetailSection } from "@amenus/ui/patterns/detail-page"

export function SimpleDetail({ bindings }: { bindings: Record<string, unknown> }) {
  return (
    <DetailPage layout="basic" item={bindings.item}>
      <DetailHeader />
      <DetailProperties properties={bindings.properties} />
      <DetailSection title="Overview" description={bindings.description} />
    </DetailPage>
  )
}
`
  const okBasic = checkCompositionPair({
    uiPath: "SimpleDetail.ui.tsx",
    uiSource: basicDefaultUi,
    knowledge,
  })
  assert.equal(okBasic.ok, true, JSON.stringify(okBasic.diagnostics, null, 2))

  // Two-column DetailPage hosted inside CollectionDetail presentation="detail-view" passes
  const hostedTwoColUi = `
import {
  CollectionDetail,
  CollectionPresentation,
  CollectionView,
} from "@amenus/ui/patterns/collection"
import {
  DetailAside,
  DetailHeader,
  DetailPage,
  DetailSection,
} from "@amenus/ui/patterns/detail-page"

export function IssuesWithDetail({ bindings }: { bindings: Record<string, unknown> }) {
  return (
    <CollectionView>
      <CollectionPresentation layout="table" items={bindings.items} fields={bindings.fields} />
      <CollectionDetail decisionId="issues.detail" presentation="detail-view" detail={bindings.detail}>
        <DetailPage decisionId="issues.detail-page" layout="two-column">
          <DetailHeader />
          <DetailSection title="Description" />
          <DetailAside title="Properties" />
        </DetailPage>
      </CollectionDetail>
    </CollectionView>
  )
}
`
  const hostedDecisions = JSON.stringify([
    {
      id: "issues.detail",
      problem: "collection.detail-opening",
      context: ["Long issue descriptions need full width"],
      references: ["collection.detail-opening.detail-view"],
      reason: "Full detail view.",
    },
    {
      id: "issues.detail-page",
      problem: "page.detail",
      parent: "issues.detail",
      context: ["Users read issue prose while referencing status and assignee"],
      references: ["page.detail.two-column"],
      reason: "Two-column split keeps properties visible.",
    },
  ])
  const okHosted = checkCompositionPair({
    uiPath: "IssuesWithDetail.ui.tsx",
    uiSource: hostedTwoColUi,
    decisionsSource: hostedDecisions,
    knowledge,
  })
  assert.equal(okHosted.ok, true, JSON.stringify(okHosted.diagnostics, null, 2))

  // Failing fixture 1: DetailAside under basic layout -> unmet-pattern-requirement
  const badAside = basicDefaultUi
    .replace("DetailProperties,", "DetailAside, DetailProperties,")
    .replace(
      "<DetailProperties properties={bindings.properties} />",
      '<DetailAside title="Properties" />',
    )
  const resAside = checkCompositionPair({
    uiPath: "BadAside.ui.tsx",
    uiSource: badAside,
    knowledge,
  })
  assert.equal(resAside.ok, false)
  assert.ok(
    resAside.diagnostics.some(
      (d) =>
        d.code === "composition/unmet-pattern-requirement" &&
        d.message.includes("page.detail.two-column"),
    ),
  )

  // Failing fixture 2: tabbed layout missing DetailTabs -> missing-slot
  const badTabbedUi = `
import { DetailHeader, DetailPage } from "@amenus/ui/patterns/detail-page"

export function MissingTabs({ bindings }: { bindings: Record<string, unknown> }) {
  return (
    <DetailPage decisionId="pr.layout" layout="tabbed" item={bindings.item}>
      <DetailHeader />
    </DetailPage>
  )
}
`
  const tabbedDecisions = JSON.stringify([
    {
      id: "pr.layout",
      problem: "page.detail",
      context: ["Multiple PR facets"],
      references: ["page.detail.tabbed"],
      reason: "Tabbed layout.",
    },
  ])
  const resMissingTabs = checkCompositionPair({
    uiPath: "MissingTabs.ui.tsx",
    uiSource: badTabbedUi,
    decisionsSource: tabbedDecisions,
    knowledge,
  })
  assert.equal(resMissingTabs.ok, false)
  assert.ok(
    resMissingTabs.diagnostics.some(
      (d) => d.code === "composition/missing-slot" && d.message.includes("<DetailTabs>"),
    ),
  )

  // Failing fixture 3: sectionSeparation="cards" without separationDecisionId -> missing-decision-for-departure
  const badSepUi = basicDefaultUi.replace(
    'layout="basic"',
    'layout="basic" sectionSeparation="cards"',
  )
  const resBadSep = checkCompositionPair({ uiPath: "BadSep.ui.tsx", uiSource: badSepUi, knowledge })
  assert.equal(resBadSep.ok, false)
  assert.ok(
    resBadSep.diagnostics.some(
      (d) =>
        d.code === "cross-file/missing-decision-for-departure" &&
        d.message.includes("detail.section-separation"),
    ),
  )

  // Failing fixture 4: DetailPage hosted inside CollectionDetail presentation="sheet" -> unmet-pattern-requirement
  const badHostedUi = hostedTwoColUi.replace(
    'decisionId="issues.detail" presentation="detail-view"',
    'presentation="sheet"',
  )
  const badHostedDecisions = JSON.stringify([
    {
      id: "issues.detail-page",
      problem: "page.detail",
      context: ["Two column"],
      references: ["page.detail.two-column"],
      reason: "Two-column split.",
    },
  ])
  const resBadHosted = checkCompositionPair({
    uiPath: "BadHosted.ui.tsx",
    uiSource: badHostedUi,
    decisionsSource: badHostedDecisions,
    knowledge,
  })
  assert.equal(resBadHosted.ok, false)
  assert.ok(
    resBadHosted.diagnostics.some(
      (d) =>
        d.code === "composition/unmet-pattern-requirement" &&
        d.message.includes("collection.detail-opening.detail-view"),
    ),
  )
})

test("enforces hierarchy.tree data-shape eligibility, mode bindings, default departures, and pure tree helpers", () => {
  const hierarchicalContext = JSON.stringify({
    inputs: ["pointer", "keyboard"],
    conventions: [],
    containerRole: "full-page",
    density: "default",
    dataShape: "hierarchical",
  })
  const flatContext = JSON.stringify({
    inputs: ["pointer", "keyboard"],
    conventions: [],
    containerRole: "full-page",
    density: "default",
    dataShape: "flat",
  })

  const outlineTreeUi = `
import { TreeHeader, TreeToolbar, TreeView } from "@amenus/ui/patterns/tree"

export function RepoTree({ bindings }: { bindings: Record<string, unknown> }) {
  return (
    <TreeView
      variant="outline"
      nodes={bindings.nodes}
      expandedIds={bindings.expandedIds}
      onToggleExpand={bindings.onToggleExpand}
      activeId={bindings.activeId}
      onSelectNode={bindings.onSelectNode}
    >
      <TreeHeader title="Files" />
      <TreeToolbar search={bindings.search} />
    </TreeView>
  )
}
`
  // Default outline tree passes with 0 records under hierarchical dataShape
  const okOutline = checkCompositionPair({
    uiPath: "RepoTree.ui.tsx",
    uiSource: outlineTreeUi,
    contextSource: hierarchicalContext,
    knowledge,
  })
  assert.equal(okOutline.ok, true, JSON.stringify(okOutline.diagnostics, null, 2))

  // Failing fixture 1: TreeView rejected when dataShape is "flat"
  const badFlatTree = checkCompositionPair({
    uiPath: "RepoTree.ui.tsx",
    uiSource: outlineTreeUi,
    contextSource: flatContext,
    knowledge,
  })
  assert.equal(badFlatTree.ok, false)
  assert.ok(
    badFlatTree.diagnostics.some(
      (d) =>
        d.code === "context/ineligible-option" && d.message.includes('context field "dataShape"'),
    ),
  )

  // Failing fixture 2: flat CollectionPresentation rejected when dataShape is "hierarchical"
  const flatTableUi = `
import { CollectionPresentation, CollectionView } from "@amenus/ui/patterns/collection"

export function FlatTable({ bindings }: { bindings: Record<string, unknown> }) {
  return (
    <CollectionView>
      <CollectionPresentation layout="table" items={bindings.items} fields={bindings.fields} />
    </CollectionView>
  )
}
`
  const badHierarchicalFlat = checkCompositionPair({
    uiPath: "FlatTable.ui.tsx",
    uiSource: flatTableUi,
    contextSource: hierarchicalContext,
    knowledge,
  })
  assert.equal(badHierarchicalFlat.ok, false)
  assert.ok(
    badHierarchicalFlat.diagnostics.some(
      (d) =>
        d.code === "context/ineligible-option" && d.message.includes('context field "dataShape"'),
    ),
  )

  // Failing fixture 3: tree-table without fields and without decisionId fails both rules
  const badTreeTable = outlineTreeUi.replace('variant="outline"', 'variant="tree-table"')
  const resBadTable = checkCompositionPair({
    uiPath: "BadTreeTable.ui.tsx",
    uiSource: badTreeTable,
    contextSource: hierarchicalContext,
    knowledge,
  })
  assert.equal(resBadTable.ok, false)
  const badTableCodes = new Set(resBadTable.diagnostics.map((d) => d.code))
  assert.ok(badTableCodes.has("composition/missing-mode-binding"))
  assert.ok(badTableCodes.has("cross-file/missing-decision-for-departure"))

  // Failing fixture 4: outline given forbidden selection binding fails
  const badOutlineSelection = outlineTreeUi.replace(
    "onSelectNode={bindings.onSelectNode}",
    "selection={bindings.selection}",
  )
  const resBadSel = checkCompositionPair({
    uiPath: "BadOutlineSelection.ui.tsx",
    uiSource: badOutlineSelection,
    contextSource: hierarchicalContext,
    knowledge,
  })
  assert.equal(resBadSel.ok, false)
  assert.ok(resBadSel.diagnostics.some((d) => d.code === "composition/forbidden-mode-binding"))

  // Pure tree helpers: tri-state cascading check state + ancestor-preserving filter
  const sampleTree = [
    {
      id: "root",
      label: "packages",
      children: [
        { id: "ui", label: "ui", children: [{ id: "tree", label: "tree.tsx" }] },
        { id: "docs", label: "docs" },
      ],
    },
  ]
  assert.equal(computeNodeCheckState(sampleTree[0], new Set(["tree"])), "indeterminate")
  assert.equal(computeNodeCheckState(sampleTree[0], new Set(["tree", "docs"])), "checked")
  assert.equal(computeNodeCheckState(sampleTree[0], new Set()), "unchecked")

  const filtered = filterTreeNodes(sampleTree, "tree.tsx")
  assert.equal(filtered.length, 1)
  assert.equal(filtered[0].id, "root")
  assert.equal(filtered[0].children?.length, 1)
  assert.equal(filtered[0].children?.[0].id, "ui")
  assert.equal(filtered[0].children?.[0].children?.[0].id, "tree")
})
