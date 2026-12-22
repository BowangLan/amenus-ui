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
import type { CustomerDirectoryBindings } from "./bindings"

export function CustomerDirectoryPage({ bindings }: { bindings: CustomerDirectoryBindings }) {
  return (
    <CollectionView surface="card">
      <CollectionHeader
        title="Customer directory"
        description="Compare plans, account status, seats, and monthly revenue."
        primaryAction={bindings.primaryAction}
        secondaryActions={bindings.secondaryActions}
      />
      <CollectionToolbar>
        <CollectionNarrowing
          mode="visible-controls"
          search={bindings.search}
          filters={bindings.filters}
        />
        <CollectionSort placement="column-header" sort={bindings.sort} />
      </CollectionToolbar>
      <CollectionSelection
        decisionId="customers.selection"
        mode="selection-toolbar"
        selection={bindings.selection}
        commands={bindings.batchCommands}
        rowActionBehavior="disable"
      />
      <CollectionPresentation
        layout="table"
        density="default"
        items={bindings.items}
        fields={bindings.fields}
        empty={bindings.empty}
      >
        <RowActions access="visible-menu" commands={bindings.rowCommands} />
      </CollectionPresentation>
      <CollectionDetail presentation="sheet" detail={bindings.detail} />
      <CollectionPagination mode="page-controls" pagination={bindings.pagination} />
    </CollectionView>
  )
}
