"use client"

import {
  Table,
  TableHead,
  TableHeader,
  TableBody,
  TableRow,
  TableCell,
  TableValue,
} from "@amenus/ui/components/table"

import { ArrowRight } from "@amenus/ui/lib/icons"
import { Bar, BarChart, XAxis } from "recharts"
import { Button } from "@amenus/ui/components/button"
import {
  CardMetrics,
  CardMetric,
  CardMeta,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@amenus/ui/components/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@amenus/ui/components/chart"
import {
  SheetBody,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@amenus/ui/components/sheet"

const period = "January – June 2026"
const deposits = [
  { month: "January", amount: 620 },
  { month: "February", amount: 900 },
  { month: "March", amount: 730 },
  { month: "April", amount: 950 },
  { month: "May", amount: 540 },
  { month: "June", amount: 780 },
]
const cumulative = deposits.reduce<number[]>((totals, { amount }) => {
  totals.push((totals.at(-1) ?? 0) + amount)
  return totals
}, [])
const total = cumulative.at(-1) ?? 0
const average = Math.round(total / deposits.length)
const dollars = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
})

function SavingsSummary() {
  return (
    <CardMetrics>
      <CardMetric label="Total saved">{dollars.format(total)}</CardMetric>
      <CardMetric label="Monthly average">{dollars.format(average)}</CardMetric>
    </CardMetrics>
  )
}

export default function ContributionHistory() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Contribution history</CardTitle>
        <CardDescription>{period}</CardDescription>
      </CardHeader>
      <CardContent className="grid min-w-0 grid-cols-1 gap-(--ui-space-section)">
        <ChartContainer
          config={{ amount: { label: "Deposit", color: "var(--card-foreground)" } }}
          className="aspect-auto h-44 w-full min-w-0"
        >
          <BarChart
            accessibilityLayer
            aria-label="Monthly deposits in US dollars. Use the arrow keys to explore each month."
            data={deposits}
            margin={{ left: 0, right: 0, top: 4, bottom: 0 }}
          >
            <XAxis
              dataKey="month"
              tickFormatter={(month: string) => month.slice(0, 3)}
              tick={{ fill: "var(--muted-foreground)" }}
              tickLine={false}
              axisLine={false}
              tickMargin={10}
              interval={0}
            />
            <ChartTooltip
              cursor={false}
              isAnimationActive={false}
              content={
                <ChartTooltipContent
                  className="min-w-0 gap-(--ui-space-detail)"

                  formatter={(value) => {
                    const amount = Number(value)
                    const difference = amount - average
                    return (
                      <div className="grid gap-(--ui-space-detail)">
                        <strong>{dollars.format(amount)}</strong>
                        <CardMeta>
                          {difference === 0
                            ? "At average"
                            : `${dollars.format(Math.abs(difference))} ${difference > 0 ? "above" : "below"} average`}
                        </CardMeta>
                      </div>
                    )
                  }}
                />
              }
            />
            <Bar
              dataKey="amount"
              fill="var(--color-amount)"
              isAnimationActive={false}
              activeBar
              shape={({ x, y, width, height, index, isActive }) => (
                <rect
                  x={x}
                  y={y}
                  width={width}
                  height={height}
                  fill="var(--color-amount)"
                  opacity={isActive ? 1 : 0.15 + (0.75 * (index + 1)) / deposits.length}
                  className="[rx:var(--radius)] motion-safe:transition-opacity"
                />
              )}
            />
          </BarChart>
        </ChartContainer>
        <SavingsSummary />
        <Sheet>
          <SheetTrigger render={<Button variant="outline" className="w-full" />}>
            View full report
            <ArrowRight />
          </SheetTrigger>
          <SheetContent className="overflow-y-auto data-[side=right]:w-full">
            <SheetHeader>
              <SheetTitle>Savings report</SheetTitle>
              <SheetDescription>{period}</SheetDescription>
            </SheetHeader>
            <SheetBody>
              <SavingsSummary />
              <Table aria-label="Deposits and cumulative savings by month">
                <TableHeader>
                  <TableRow>
                    <TableHead scope="col">Month</TableHead>
                    <TableHead scope="col" className="text-end">
                      Deposit
                    </TableHead>
                    <TableHead scope="col" className="text-end">
                      To date
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {deposits.map(({ month, amount }, index) => (
                    <TableRow key={month}>
                      <TableCell rowHeader>{month}</TableCell>
                      <TableCell className="text-end">{dollars.format(amount)}</TableCell>
                      <TableCell className="text-end">
                        <TableValue>{dollars.format(cumulative[index]!)}</TableValue>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </SheetBody>
          </SheetContent>
        </Sheet>
      </CardContent>
    </Card>
  )
}
