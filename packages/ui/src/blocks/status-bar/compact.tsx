import { CardMeta, CardStatus } from "@amenus/ui/components/card"
import { ArrowDown, ArrowUp, UsersRound } from "@amenus/ui/lib/icons"
import { formatRate, matchesFilter, useTransfers } from "@amenus/ui/lib/transfers"

export default function CompactStatusBar() {
  const { rows, download, upload } = useTransfers()
  const peers = rows.reduce((sum, row) => sum + (matchesFilter(row, "Active") ? row.peers : 0), 0)

  return (
    <footer className="flex w-full flex-wrap items-center gap-(--ui-space-group) whitespace-nowrap">
      <div className="flex items-center gap-(--ui-space-inline)">
        <CardStatus>
          <ArrowDown />
          <span className="sr-only">Download</span>
          {formatRate(download)}
        </CardStatus>
        <CardStatus>
          <ArrowUp />
          <span className="sr-only">Upload</span>
          {formatRate(upload)}
        </CardStatus>
      </div>
      <CardStatus>
        <UsersRound />
        {peers} peers · 4 connecting
      </CardStatus>
      <CardMeta>Session ↓ 9.8 GB ↑ 6.2 GB</CardMeta>
    </footer>
  )
}
