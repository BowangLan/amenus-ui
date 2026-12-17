import type { MouseEventHandler } from "react"
import { ComponentDetailPage } from "./component-detail-page"
import { getItemById } from "./index"

export default function ComponentDetailRoute({
  componentId,
  onSelectComponent,
  onLink,
}: {
  componentId: string
  onSelectComponent: (id: string) => void
  onLink?: MouseEventHandler<HTMLAnchorElement>
}) {
  const item = getItemById(componentId)
  if (!item) return null
  return <ComponentDetailPage item={item} onSelectComponent={onSelectComponent} onLink={onLink} />
}
