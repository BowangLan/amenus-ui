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
import type { SupportInboxBindings } from "./bindings"

export function SupportInboxPage({ bindings }: { bindings: SupportInboxBindings }) {
  return (
    <CollectionView surface="plain">
      <CollectionHeader title="Support inbox" description="Triage incoming customer tickets." />
      <CollectionToolbar>
        <CollectionNarrowing
          decisionId="support-inbox.narrowing"
          mode="filter-menu"
          search={bindings.search}
          filters={bindings.filters}
        />
        <CollectionSort
          decisionId="support-inbox.sorting"
          placement="separate-control"
          sort={bindings.sort}
        />
      </CollectionToolbar>
      <CollectionSelection
        decisionId="support-inbox.selection"
        mode="selection-toolbar"
        selection={bindings.selection}
        commands={bindings.batchCommands}
        rowActionBehavior="disable"
      />
      <CollectionPresentation
        decisionId="support-inbox.presentation"
        layout="list"
        density="compact"
        items={bindings.items}
        fields={bindings.fields}
        empty={bindings.empty}
      >
        <RowActions
          decisionId="support-inbox.row-actions"
          access="reveal-on-hover"
          commands={bindings.rowCommands}
        />
      </CollectionPresentation>
      <CollectionDetail
        decisionId="support-inbox.detail"
        presentation="adjacent-inspector"
        detail={bindings.detail}
      />
      <CollectionPagination
        decisionId="support-inbox.pagination"
        mode="page-controls"
        pagination={bindings.pagination}
      />
    </CollectionView>
  )
}
