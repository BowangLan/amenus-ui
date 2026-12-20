import { TrendingDown, TrendingUp } from "@amenus/ui/lib/icons"
import { Badge } from "@amenus/ui/components/badge"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardMeta,
  CardTitle,
} from "@amenus/ui/components/card"
import { Progress, ProgressLabel, ProgressValue } from "@amenus/ui/components/progress"

const stats = [
  { id: "revenue", label: "Monthly revenue", value: "$48,210", change: "+12.4%", up: true },
  { id: "customers", label: "Active customers", value: "1,284", change: "+3.1%", up: true },
  { id: "conversion", label: "Trial conversion", value: "18.6%", change: "+0.8 pts", up: true },
  { id: "churn", label: "Churn", value: "2.3%", change: "+0.4 pts", up: false },
]

export default function Stats() {
  return (
    <div className="@container w-full">
      <div className="grid gap-(--ui-space-group) @lg:grid-cols-2 @4xl:grid-cols-4">
        {stats.map(({ id, label, value, change, up }) => (
          <Card key={id} size="sm">
            <CardHeader>
              <CardDescription>{label}</CardDescription>
              <CardTitle>{value}</CardTitle>
              <CardAction>
                <Badge variant="soft" intent={up ? "success" : "danger"}>
                  {up ? <TrendingUp /> : <TrendingDown />}
                  {change}
                </Badge>
              </CardAction>
            </CardHeader>
            <CardContent>
              <CardMeta>Compared with the previous 30 days</CardMeta>
            </CardContent>
          </Card>
        ))}
        <Card size="sm" className="@lg:col-span-2 @4xl:col-span-4">
          <CardHeader>
            <CardTitle>Plan usage</CardTitle>
            <CardDescription>Resets on January 1.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-(--ui-space-group) @lg:grid-cols-3">
            <Progress value={68}>
              <ProgressLabel>Seats</ProgressLabel>
              <ProgressValue />
            </Progress>
            <Progress value={42}>
              <ProgressLabel>Storage</ProgressLabel>
              <ProgressValue />
            </Progress>
            <Progress value={91}>
              <ProgressLabel>API requests</ProgressLabel>
              <ProgressValue />
            </Progress>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
