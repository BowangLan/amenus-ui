import { useState } from "react"
import { Button } from "@amenus/ui/components/button"
import { Calendar } from "@amenus/ui/components/calendar"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardMeta,
  CardTitle,
} from "@amenus/ui/components/card"
import { Label } from "@amenus/ui/components/label"
import { ToggleGroup, ToggleGroupItem } from "@amenus/ui/components/toggle-group"

// A fixed "today" keeps the sample month stable between renders and screenshots.
const today = new Date(2026, 11, 21)

const slots = [
  { time: "9:00 AM" },
  { time: "9:30 AM", taken: true },
  { time: "10:30 AM" },
  { time: "1:00 PM" },
  { time: "2:30 PM", taken: true },
  { time: "4:00 PM" },
]

export default function Booking() {
  const [date, setDate] = useState<Date | undefined>(new Date(2026, 11, 22))
  return (
    <Card className="mx-auto w-full max-w-2xl">
      <CardHeader>
        <CardTitle>Book a product demo</CardTitle>
        <CardDescription>30 minutes · Video call · Pacific Time (UTC−8)</CardDescription>
      </CardHeader>
      <CardContent className="@container">
        <div className="grid gap-(--ui-space-section) @lg:grid-cols-[auto_1fr]">
          <Calendar
            mode="single"
            today={today}
            defaultMonth={today}
            selected={date}
            onSelect={setDate}
            disabled={[{ before: today }, { dayOfWeek: [0, 6] }]}
            className="justify-self-center"
          />
          <div className="grid content-start gap-(--ui-space-inline)">
            <Label id="booking-time-label">
              {date?.toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
              }) ?? "Choose a day"}
            </Label>
            <ToggleGroup
              variant="outline"
              orientation="vertical"
              defaultValue={["10:30 AM"]}
              aria-labelledby="booking-time-label"
              className="grid"
            >
              {slots.map(({ time, taken }) => (
                <ToggleGroupItem key={time} value={time} disabled={taken}>
                  {time}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <CardMeta>You'll get a calendar invite by email.</CardMeta>
        <div aria-hidden className="flex-1" />
        <Button disabled={!date}>Confirm booking</Button>
      </CardFooter>
    </Card>
  )
}
