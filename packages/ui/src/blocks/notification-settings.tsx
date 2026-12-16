"use client"

import { useId, useState } from "react"
import { FolderKanban, MessageSquare, UserPlus } from "@amenus/ui/lib/icons"
import {
  CardStatus,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@amenus/ui/components/card"
import { Label } from "@amenus/ui/components/label"
import { Switch } from "@amenus/ui/components/switch"
import { Separator } from "@amenus/ui/components/separator"
import { NativeSelect } from "@amenus/ui/components/native-select"
import { RadioGroup, RadioGroupItem } from "@amenus/ui/components/radio-group"

const alerts = [
  { label: "Direct messages", icon: MessageSquare },
  { label: "Project updates", icon: FolderKanban },
  { label: "New followers", icon: UserPlus },
]

export default function NotificationSettings() {
  const digestId = useId()
  const [enabled, setEnabled] = useState(["Direct messages", "Project updates"])
  const [digest, setDigest] = useState("Weekly")
  const [time, setTime] = useState("Morning")
  const schedule = digest === "Weekly" ? "Mondays" : "Every day"
  const hour = time === "Morning" ? "8 AM" : "6 PM"

  return (
    <Card className="gap-(--ui-space-inline)">
      <CardHeader>
        <CardTitle>Email notifications</CardTitle>
        <CardDescription size="sm">
          <output>
            {enabled.length} of {alerts.length} instant alerts enabled
          </output>
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-(--ui-space-group)">
        <div className="-mx-(--ui-space-inline) grid">
          {alerts.map(({ label, icon: Icon }) => (
            <Label key={label} variant="row">
              <Icon aria-hidden="true" />
              {label}
              <Switch
                checked={enabled.includes(label)}
                onCheckedChange={(checked) =>
                  setEnabled(
                    checked ? [...enabled, label] : enabled.filter((item) => item !== label),
                  )
                }
              />
            </Label>
          ))}
        </div>
        <Separator />
        <div className="flex items-center justify-between gap-(--ui-space-inline)">
          <div className="grid gap-(--ui-space-detail)">
            <Label htmlFor={digestId}>Email digest</Label>
            <CardStatus>
              {digest === "Off" ? "No summary emails" : `${schedule} at ${hour}`}
            </CardStatus>
          </div>
          <NativeSelect id={digestId} value={digest} onChange={(e) => setDigest(e.target.value)}>
            {["Daily", "Weekly", "Off"].map((option) => (
              <option key={option}>{option}</option>
            ))}
          </NativeSelect>
        </div>
        {digest !== "Off" && (
          <RadioGroup
            aria-label="Delivery time"
            value={time}
            onValueChange={setTime}
            className="grid-cols-2"
          >
            {["Morning", "Evening"].map((option) => (
              <Label key={option} variant="choice">
                <RadioGroupItem value={option} />
                {option}
              </Label>
            ))}
          </RadioGroup>
        )}
      </CardContent>
    </Card>
  )
}
