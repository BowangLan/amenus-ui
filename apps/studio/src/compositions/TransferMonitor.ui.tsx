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
import type { TransferMonitorBindings } from "./bindings"

export function TransferMonitorPage({ bindings }: { bindings: TransferMonitorBindings }) {
  return (
    <CollectionView surface="plain">
      <CollectionToolbar>
        <CollectionNarrowing
          decisionId="transfer-monitor.narrowing"
          mode="search-only"
          search={bindings.search}
        />
        <CollectionSort
          decisionId="transfer-monitor.sorting"
          placement="column-header"
          sort={bindings.sort}
        />
      </CollectionToolbar>
      <CollectionSelection decisionId="transfer-monitor.selection" mode="none" />
      <CollectionPresentation
        decisionId="transfer-monitor.presentation"
        layout="table"
        density="compact"
        stickyHeader={true}
        items={bindings.items}
        fields={bindings.fields}
        empty={bindings.empty}
      >
        <RowActions
          decisionId="transfer-monitor.row-actions"
          access="context-only"
          commands={bindings.rowCommands}
        />
      </CollectionPresentation>
      <CollectionDetail
        decisionId="transfer-monitor.detail"
        presentation="expanded-row"
        detail={bindings.detail}
      />
      <CollectionPagination decisionId="transfer-monitor.pagination" mode="show-all" />
    </CollectionView>
  )
}
