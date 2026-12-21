import { Button } from "@amenus/ui/components/button"
import { CardMeta } from "@amenus/ui/components/card"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@amenus/ui/components/dialog"
import { SegmentMap } from "@amenus/ui/components/segment-map"
import { Separator } from "@amenus/ui/components/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@amenus/ui/components/tabs"
import { Tooltip, TooltipContent, TooltipTrigger } from "@amenus/ui/components/tooltip"
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  CircleHelp,
  Cloud,
  FileText,
  Info,
  NotebookPen,
  Server,
  Settings,
  TrendingUp,
  UsersRound,
} from "@amenus/ui/lib/icons"
import { formatRate, formatSize, type Transfer, useTransfers } from "@amenus/ui/lib/transfers"

function Fields({ rows }: { rows: [string, string | number][] }) {
  return (
    <div className="grid min-w-0 content-start gap-(--ui-space-detail)">
      {rows.map(([label, value], index) => (
        <div key={label}>
          {index > 0 && <Separator />}
          <dl className="flex items-baseline justify-between gap-(--ui-space-inline)">
            <dt className="shrink-0">
              <CardMeta>{label}</CardMeta>
            </dt>
            <dd className="min-w-0 truncate text-end" title={String(value)}>
              <CardMeta>
                <strong>{value}</strong>
              </CardMeta>
            </dd>
          </dl>
        </div>
      ))}
    </div>
  )
}

function Summary({ transfer: t }: { transfer: Transfer }) {
  const pieces = Math.ceil(t.size / 4)
  const done = Math.round((t.progress * pieces) / 100)
  // A deterministic sample of piece locations, with contiguous runs and occasional gaps.
  const sample = Array.from({ length: Math.min(pieces, 256) }, (_, i) => i)
  const completion = sample.map((i) =>
    Number((i * 7 + (i % 11) * 13 + t.id * 31) % 101 < t.progress * 1.01),
  )
  const copies = sample.map(
    (i) => Math.min(t.seeds, 1) + Math.round((t.peers * ((i * 37 + t.id) % 19)) / 19),
  )
  const availability = copies.reduce((sum, n) => sum + n, 0) / copies.length
  return (
    <div className="@container grid min-w-0 gap-(--ui-space-group)">
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-(--ui-space-group) gap-y-(--ui-space-detail)">
        <CardMeta>Done</CardMeta>
        <SegmentMap
          values={completion}
          variant="discrete"
          segmentTitle={(value, index) =>
            `Sample ${index + 1} · ${value ? "Downloaded" : "Missing"}`
          }
          aria-label={`Completed pieces, ${t.progress}%`}
        />
        <CardMeta className="text-end">
          <strong>{t.progress}%</strong>
        </CardMeta>
        <div className="flex items-center gap-(--ui-space-detail)">
          <CardMeta>Availability</CardMeta>
          <Tooltip>
            <TooltipTrigger
              render={<Button size="icon-xs" variant="ghost" aria-label="About availability" />}
            >
              <CircleHelp />
            </TooltipTrigger>
            <TooltipContent>
              Average copies of each piece across connected seeds and peers.
            </TooltipContent>
          </Tooltip>
        </div>
        <SegmentMap
          values={copies.map((n) => n / Math.max(1, Math.min(t.seeds, 1) + t.peers))}
          variant="intensity"
          segmentTitle={(_, index) => `Sample ${index + 1} · ${copies[index]} copies`}
          aria-label={`Piece availability, ${availability.toFixed(2)} copies`}
        />
        <CardMeta className="text-end">
          <strong>{availability.toFixed(2)}</strong>
        </CardMeta>
      </div>
      <div className="grid gap-(--ui-space-section) @3xl:grid-cols-3">
        <Fields
          rows={[
            ["Time left", Number.isFinite(t.eta) && t.eta ? `${t.eta} min` : "—"],
            ["Downloaded", `${formatSize((t.size * t.progress) / 100)} of ${formatSize(t.size)}`],
            ["Seeds", t.seeds],
            ["Pieces", `${done} of ${pieces}`],
            ["Category", t.category],
          ]}
        />
        <Fields
          rows={[
            ["Connections", t.seeds + t.peers],
            ["Uploaded", formatSize(((t.size * t.progress) / 100) * t.ratio)],
            ["Peers", t.peers],
            ["Folder", "Downloads/" + t.category],
            ["Tracker", t.tracker],
          ]}
        />
        <Fields
          rows={[
            ["Status", t.status],
            ["Ratio", t.ratio.toFixed(2)],
            ["Download", formatRate(t.download)],
            ["Upload", formatRate(t.upload)],
            ["Piece size", "4 MB"],
          ]}
        />
      </div>
    </div>
  )
}

export function OpenDetails({ transfer }: { transfer: Transfer }) {
  return (
    <Dialog>
      <DialogTrigger
        render={<Button variant="ghost" size="icon-sm" aria-label="Open transfer details" />}
      >
        <ArrowUpRight />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{transfer.name}</DialogTitle>
        </DialogHeader>
        <Summary transfer={transfer} />
      </DialogContent>
    </Dialog>
  )
}

export default function DockedInspector() {
  const { selected: t, inspector, setInspector, act } = useTransfers()
  if (!t) return <CardMeta>Select a transfer to see details.</CardMeta>
  if (!inspector)
    return (
      <Button size="sm" variant="ghost" onClick={() => setInspector(true)}>
        <ChevronUp /> Show details
      </Button>
    )
  const tabs = [
    ["General", Info],
    ["Journal", NotebookPen],
    ["Trackers", Server, 1],
    ["Peers", UsersRound, t.peers],
    ["HTTP sources", Cloud, 0],
    ["Files", FileText],
    ["Speed", TrendingUp],
    ["Options", Settings],
  ] as const
  const active = t.status === "Downloading" || t.status === "Seeding"
  return (
    <section aria-label="Transfer inspector" className="min-w-0 w-full">
      <Tabs defaultValue="General">
        <div className="flex items-center gap-(--ui-space-inline)">
          <div className="min-w-0 overflow-x-auto">
            <TabsList aria-label="Transfer details">
              {tabs.map(([name, Icon, count]) => (
                <TabsTrigger key={name} value={name}>
                  <Icon />
                  {name}
                  {count !== undefined && <CardMeta>{count}</CardMeta>}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
          <CardMeta title={t.name} className="ms-auto max-w-36 truncate">
            {t.name}
          </CardMeta>
          <OpenDetails transfer={t} />
          <Button
            size="icon-sm"
            variant="ghost"
            aria-label="Collapse transfer details"
            onClick={() => setInspector(false)}
          >
            <ChevronDown />
          </Button>
        </div>
        <Separator />
        <TabsContent value="General">
          <Summary transfer={t} />
        </TabsContent>
        <TabsContent value="Journal">
          <Fields
            rows={[
              ["Added", t.name],
              ["Tracker", t.tracker],
              ["Current state", t.status],
            ]}
          />
        </TabsContent>
        <TabsContent value="Trackers">
          <Fields
            rows={[
              ["Tracker", t.tracker],
              ["Seeds", t.seeds],
              ["Peers", t.peers],
            ]}
          />
        </TabsContent>
        <TabsContent value="Peers">
          <Fields
            rows={[
              ["Connected peers", t.peers],
              ["Seeds", t.seeds],
              ["Ratio", t.ratio.toFixed(2)],
            ]}
          />
        </TabsContent>
        <TabsContent value="HTTP sources">
          <CardMeta>No HTTP sources for this transfer.</CardMeta>
        </TabsContent>
        <TabsContent value="Files">
          <Fields
            rows={[
              ["Name", t.name],
              ["Size", formatSize(t.size)],
              ["Downloaded", formatSize((t.size * t.progress) / 100)],
            ]}
          />
        </TabsContent>
        <TabsContent value="Speed">
          <Fields
            rows={[
              ["Download", formatRate(t.download)],
              ["Upload", formatRate(t.upload)],
            ]}
          />
        </TabsContent>
        <TabsContent value="Options">
          <Button size="sm" variant="outline" onClick={() => act(active ? "Pause" : "Start")}>
            {active ? "Pause" : "Start"} transfer
          </Button>
        </TabsContent>
      </Tabs>
    </section>
  )
}
