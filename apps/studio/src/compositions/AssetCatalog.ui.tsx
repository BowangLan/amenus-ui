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
import type { AssetCatalogBindings } from "./bindings"

export function AssetCatalogPage({ bindings }: { bindings: AssetCatalogBindings }) {
  return (
    <CollectionView surface="card">
      <CollectionHeader
        title="Asset catalog"
        description="Browse reusable templates and design assets for your team."
        primaryAction={bindings.primaryAction}
        secondaryActions={bindings.secondaryActions}
      />
      <CollectionToolbar>
        <CollectionNarrowing
          decisionId="assets.narrowing"
          mode="structured-query"
          search={bindings.search}
          filters={bindings.filters}
        />
        <CollectionSort
          decisionId="assets.sorting"
          placement="separate-control"
          sort={bindings.sort}
        />
      </CollectionToolbar>
      <CollectionSelection
        decisionId="assets.selection"
        mode="selection-summary"
        selection={bindings.selection}
      />
      <CollectionPresentation
        decisionId="assets.presentation"
        layout="cards"
        density="default"
        items={bindings.items}
        fields={bindings.fields}
        empty={bindings.empty}
      >
        <RowActions
          decisionId="assets.row-actions"
          access="direct-action"
          commands={bindings.rowCommands}
        />
      </CollectionPresentation>
      <CollectionDetail
        decisionId="assets.detail"
        presentation="adjacent-inspector"
        detail={bindings.detail}
      />
      <CollectionPagination
        decisionId="assets.pagination"
        mode="load-more"
        pagination={bindings.pagination}
      />
    </CollectionView>
  )
}
