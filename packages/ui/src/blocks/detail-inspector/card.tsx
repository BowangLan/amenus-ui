import { Button } from "@amenus/ui/components/button"
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardMeta,
  CardMetric,
  CardMetrics,
  CardTitle,
} from "@amenus/ui/components/card"
import { StatusBadge } from "@amenus/ui/components/status-badge"
import { ArrowDown, ArrowUp, X } from "@amenus/ui/lib/icons"
import { formatRate, formatSize, useTransfers } from "@amenus/ui/lib/transfers"
import { OpenDetails } from "./docked.js"

export default function InspectorCard() {
  const { selected: t, inspector, setInspector } = useTransfers()
  if (!t) return <CardMeta>Select a transfer to see details.</CardMeta>
  if (!inspector)
    return (
      <Button variant="outline" size="sm" onClick={() => setInspector(true)}>
        Show details
      </Button>
    )
  const seeding = t.status === "Seeding"
  return (
    <section aria-label="Transfer inspector" className="w-full min-w-0">
      <Card size="sm" className="h-full">
        <CardHeader>
          <CardMeta>Details · {t.category}</CardMeta>
          <CardTitle className="truncate" title={t.name}>
            {t.name}
          </CardTitle>
          <CardAction className="flex">
            <OpenDetails transfer={t} />
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label="Close transfer details"
              onClick={() => setInspector(false)}
            >
              <X />
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-(--ui-space-inline)">
          <StatusBadge
            tone={
              t.progress === 100 ? "success" : t.status === "Downloading" ? "warning" : "neutral"
            }
          >
            {t.status}
          </StatusBadge>
          <CardMeta className="flex items-center gap-(--ui-space-detail)">
            {seeding ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
            {formatRate(seeding ? t.upload : t.download)}
            {Number.isFinite(t.eta) && t.eta > 0 && ` · ${t.eta} min left`}
          </CardMeta>
        </CardContent>
        <CardContent className="mt-auto flex items-center gap-(--ui-space-group)">
          <CardMetrics className="shrink-0">
            <CardMetric label={<span className="sr-only">Complete</span>}>
              {Math.round(t.progress)}%
            </CardMetric>
          </CardMetrics>
          <div className="flex flex-1 flex-wrap justify-between gap-(--ui-space-inline)">
            <CardMeta>
              <strong>{formatSize((t.size * t.progress) / 100)}</strong>
              <br />
              downloaded
            </CardMeta>
            <CardMeta>
              <strong>{formatSize(t.size)}</strong>
              <br />
              size
            </CardMeta>
            <CardMeta>
              <strong>{t.peers}</strong>
              <br />
              peers
            </CardMeta>
          </div>
        </CardContent>
      </Card>
    </section>
  )
}
