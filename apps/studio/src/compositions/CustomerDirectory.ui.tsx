import {
  CollectionView,
  CollectionHeader,
  CollectionToolbar,
  CollectionNarrowing,
  CollectionSort,
  CollectionSelection,
  CollectionPresentation,
  CollectionDetail,
  CollectionPagination,
  RowActions,
} from "@amenus/ui/patterns/collection"
import type { CustomerDirectoryBindings } from "./bindings"

export function CustomerDirectoryPage({ bindings }: { bindings: CustomerDirectoryBindings }) {
  return (
    <CollectionView surface="plain">
      <CollectionHeader
        title="Customer directory"
        description="Compare plans, account status, seats, and monthly revenue."
        primaryAction={bindings.primaryAction}
        secondaryActions={bindings.secondaryActions}
      />
      <CollectionToolbar>
        <CollectionNarrowing
          decisionId="customers.narrowing"
          mode="visible-controls"
          search={bindings.search}
          filters={bindings.filters}
          views={bindings.views}
        />
        <CollectionSort
          decisionId="customers.sorting"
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
