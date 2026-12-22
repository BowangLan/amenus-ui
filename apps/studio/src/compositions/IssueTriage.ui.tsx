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
import type { IssueTriageBindings } from "./bindings"

export function IssueTriagePage({ bindings }: { bindings: IssueTriageBindings }) {
  return (
    <CollectionView surface="plain">
      <CollectionHeader title="Issue triage" primaryAction={bindings.primaryAction} />
      <CollectionToolbar>
        <CollectionNarrowing
          decisionId="issue-triage.narrowing"
          mode="filter-menu"
          search={bindings.search}
          filters={bindings.filters}
          views={bindings.views}
        />
        <CollectionSort
          decisionId="issue-triage.sorting"
          placement="separate-control"
          sort={bindings.sort}
        />
      </CollectionToolbar>
      <CollectionSelection
        decisionId="issue-triage.selection"
        mode="contextual-commands"
        selection={bindings.selection}
        commands={bindings.batchCommands}
        rowActionBehavior="disable"
      />
      <CollectionPresentation
        decisionId="issue-triage.presentation"
        layout="list"
        density="compact"
        grouping="collapsible"
        items={bindings.items}
        fields={bindings.fields}
        groups={bindings.groups}
        empty={bindings.empty}
      >
        <RowActions
          decisionId="issue-triage.row-actions"
          access="button-and-context"
          commands={bindings.rowCommands}
        />
      </CollectionPresentation>
      <CollectionDetail
        decisionId="issue-triage.detail"
        presentation="detail-view"
        detail={bindings.detail}
      />
      <CollectionPagination
        decisionId="issue-triage.results"
        mode="show-all"
        pagination={bindings.pagination}
      />
    </CollectionView>
  )
}
