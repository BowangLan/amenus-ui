import { useState } from "react"
import { Bar, BarChart, LabelList, XAxis } from "recharts"
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardMeta,
  CardMetric,
  CardMetrics,
} from "@amenus/ui/components/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@amenus/ui/components/chart"
import { NativeSelect, NativeSelectOption } from "@amenus/ui/components/native-select"
import { SegmentMap } from "@amenus/ui/components/segment-map"
import { formatRate, useTransfers } from "@amenus/ui/lib/transfers"

// Previous one-minute samples. The last bar follows the active transfers.
const history = [
  8.9, 8.1, 7.2, 2.8, 2.6, 3.1, 2, 3.4, 3.2, 1.2, 1.5, 1.7, 2, 1.5, 1.3, 1.8, 1.3, 1.2, 2.7, 2.4,
  2.3, 3.4, 3.2, 2.7, 2.4, 1.9, 1.2, 1.1, 1.3, 1.6, 1.1, 1.2, 1.6, 4.5, 5.6, 4.8, 3.2, 3, 4.4, 6.4,
  6.1, 5.5, 6.8, 8.6, 5.3, 4.9, 5.1, 6.2, 8.4, 7.1, 5.7, 5.3, 6.8, 6.3, 7.5, 5.4, 5, 5.2, 7.9,
]

export default function LiveStats() {
  const { rows, download, upload } = useTransfers()
  const [minutes, setMinutes] = useState(30)
  const samples = [...history, download].slice(-minutes)
  const data = samples.map((rate, i) => ({
    time: i === minutes - 1 ? "Now" : minutes - i - 1 + " min ago",
    rate: Number(rate.toFixed(1)),
    completed: [4, 9].includes(minutes - i - 1) ? "✓" : "",
  }))
  const active = rows.filter((row) => row.status === "Downloading")
  const waiting = rows.filter((row) => row.status === "Queued")
  const slots = active.length + waiting.length
  const remaining = [...active, ...waiting].reduce(
    (sum, row) => sum + row.size * (1 - row.progress / 100),
    0,
  )
  const peers = rows.reduce((sum, row) => sum + row.peers, 0)

  return (
    <div className="@container h-full min-w-0 w-full">
      <div className="grid h-full gap-(--ui-space-group) @xs:grid-cols-2 @[39rem]:grid-cols-[2fr_1fr_1fr]">
        <Card size="sm" className="@xs:col-span-2 @[39rem]:col-span-1">
          <CardHeader>
            <CardMetrics>
              <CardMetric label="Download">{formatRate(download)}</CardMetric>
            </CardMetrics>
            <CardAction>
              <NativeSelect
                aria-label="Download history"
                size="xs"
                value={minutes}
                onChange={(event) => setMinutes(Number(event.target.value))}
              >
                {[15, 30, 60].map((value) => (
                  <NativeSelectOption key={value} value={value}>
                    {value} min
                  </NativeSelectOption>
                ))}
              </NativeSelect>
              <CardMeta className="block">Peak {formatRate(Math.max(...samples))}</CardMeta>
            </CardAction>
          </CardHeader>
          <CardContent className="mt-auto">
            <ChartContainer
              className="h-16 w-full aspect-auto"
              config={{ rate: { label: "MB/s", color: "var(--foreground)" } }}
            >
              <BarChart
                data={data}
                margin={{ top: 14, right: 0, left: 0, bottom: 0 }}
                aria-label={"Download speed over " + minutes + " minutes"}
              >
                <XAxis hide dataKey="time" />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar isAnimationActive={false} dataKey="rate" fill="var(--color-rate)">
                  <LabelList
                    dataKey="completed"
                    position="top"
                    fill="var(--foreground)"
                    offset={2}
                  />
                </Bar>
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
        <Card size="sm">
          <CardContent>
            <CardMetrics>
              <CardMetric label="Upload">{formatRate(upload)}</CardMetric>
            </CardMetrics>
            <CardMeta>{rows.filter((row) => row.status === "Seeding").length} seeding</CardMeta>
          </CardContent>
          <CardContent className="mt-auto">
            <CardMeta className="flex justify-between">
              Peers <strong>{peers}</strong>
            </CardMeta>
          </CardContent>
        </Card>
        <Card size="sm">
          <CardContent>
            <CardMetrics>
              <CardMetric label="Queue">
                {download
                  ? Math.ceil(remaining / download / 60) + " min left"
                  : slots
                    ? "Waiting"
                    : "Empty"}
              </CardMetric>
            </CardMetrics>
            <CardMeta>
              {active.length} active · {waiting.length} waiting
            </CardMeta>
            <SegmentMap
              variant="spaced"
              className="mt-(--ui-space-inline)"
              aria-label={active.length + " of " + slots + " running"}
              values={Array.from({ length: slots }, (_, i) => Number(i < active.length))}
            />
          </CardContent>
          <CardContent className="mt-auto">
            <CardMeta>When done</CardMeta>
            <NativeSelect aria-label="When done" size="xs">
              <NativeSelectOption>Nothing</NativeSelectOption>
              <NativeSelectOption>Notify me</NativeSelectOption>
              <NativeSelectOption>Pause all</NativeSelectOption>
            </NativeSelect>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
