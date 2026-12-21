import { CardMeta, CardStatus } from "@amenus/ui/components/card"
import { Separator } from "@amenus/ui/components/separator"
import { StatusBadge } from "@amenus/ui/components/status-badge"
import { ArrowDown, ArrowUp } from "@amenus/ui/lib/icons"
import { formatRate, formatSize, useTransfers } from "@amenus/ui/lib/transfers"

export default function StatusBar() {
  const { rows, download, upload } = useTransfers()
  const size = rows.reduce((sum, row) => sum + row.size, 0)
  return (
    <footer className="flex w-full flex-wrap items-center gap-(--ui-space-inline) whitespace-nowrap">
      <CardMeta>
        Torrents <strong>{rows.length}</strong> · {formatSize(size)}
      </CardMeta>
      <div className="flex items-center gap-(--ui-space-inline)">
        <Separator orientation="vertical" className="h-3" />
        <StatusBadge tone="success">Connected</StatusBadge>
        <CardMeta>
          Port <strong>6881</strong>
        </CardMeta>
      </div>
      <div className="flex items-center gap-(--ui-space-inline)">
        <Separator orientation="vertical" className="h-3" />
        <CardMeta>
          DHT <strong>312</strong> nodes
        </CardMeta>
      </div>
      <div className="flex items-center gap-(--ui-space-inline)">
        <Separator orientation="vertical" className="h-3" />
        <CardStatus>
          <ArrowDown />
          <span className="sr-only">Download</span>
          <strong>{formatRate(download)}</strong> (9.8 GB)
        </CardStatus>
        <CardStatus>
          <ArrowUp />
          <span className="sr-only">Upload</span>
          <strong>{formatRate(upload)}</strong> (6.2 GB)
        </CardStatus>
      </div>
      <CardMeta className="ms-auto">
        Free on D <strong>412 GB</strong>
      </CardMeta>
    </footer>
  )
}
