"use client"

import { useState } from "react"
import { Plus } from "@amenus/ui/lib/icons"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@amenus/ui/components/card"
import { AvatarButton, AvatarDetails, Avatar, AvatarFallback } from "@amenus/ui/components/avatar"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@amenus/ui/components/hover-card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@amenus/ui/components/select"
import { Separator } from "@amenus/ui/components/separator"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@amenus/ui/components/dialog"
import { Button } from "@amenus/ui/components/button"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@amenus/ui/components/combobox"

const roles = ["Admin", "Editor", "Viewer"] as const
type Member = {
  name: string
  title: string
  initialRole: (typeof roles)[number]
}

const members: Member[] = [
  { name: "Maya Chen", title: "Product designer", initialRole: "Editor" },
  { name: "Oliver Park", title: "Engineer", initialRole: "Viewer" },
  { name: "Nina Reed", title: "Design lead", initialRole: "Admin" },
]
const directory: Member[] = [
  { name: "Sam Rivera", title: "Researcher", initialRole: "Viewer" },
  { name: "Alex Woods", title: "Engineer", initialRole: "Viewer" },
  { name: "June Kim", title: "Product manager", initialRole: "Viewer" },
  { name: "Noah Kelly", title: "Designer", initialRole: "Viewer" },
]

export default function TeamAccess() {
  const [team, setTeam] = useState(members)
  const [pending, setPending] = useState<Member | null>(null)
  const [open, setOpen] = useState(false)
  const available = directory.filter((person) => !team.includes(person))

  return (
    <Card>
      <CardHeader>
        <CardTitle>Team access</CardTitle>
        <CardDescription size="sm">{team.length} project members</CardDescription>
        <CardAction className="self-center">
          <Dialog
            open={open}
            onOpenChange={(nextOpen) => {
              setOpen(nextOpen)
              if (!nextOpen) setPending(null)
            }}
          >
            <DialogTrigger
              render={<Button variant="outline" size="sm" disabled={!available.length} />}
            >
              <Plus data-icon="inline-start" />
              Add member
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add a project member</DialogTitle>
                <DialogDescription>New members start with viewer access.</DialogDescription>
              </DialogHeader>
              <Combobox
                items={available}
                value={pending}
                onValueChange={setPending}
                itemToStringLabel={(person) => person.name}
              >
                <ComboboxInput
                  placeholder="Search directory"
                  aria-label="Search directory"
                  showClear
                />
                <ComboboxContent>
                  <ComboboxEmpty>No matches</ComboboxEmpty>
                  <ComboboxList>
                    {(person: Member) => (
                      <ComboboxItem value={person} key={person.name}>
                        {person.name}
                      </ComboboxItem>
                    )}
                  </ComboboxList>
                </ComboboxContent>
              </Combobox>
              <DialogFooter>
                <Button
                  disabled={!pending}
                  onClick={() => {
                    if (!pending) return
                    setTeam([...team, pending])
                    setPending(null)
                    setOpen(false)
                  }}
                >
                  Add to project
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardAction>
      </CardHeader>
      <Separator />
      <CardContent>
        <ul className="grid gap-(--ui-space-section)">
          {team.map(({ name, title, initialRole }, i) => (
            <li key={name} className="flex min-w-0 items-center gap-(--ui-space-row)">
              <HoverCard>
                <HoverCardTrigger render={<AvatarButton aria-label={name} />}>
                  <Avatar size="lg" aria-hidden="true">
                    <AvatarFallback colorIndex={i}>
                      {name.split(" ").map((word) => word[0])}
                    </AvatarFallback>
                  </Avatar>
                  <AvatarDetails name={name} description={title} />
                </HoverCardTrigger>
                <HoverCardContent align="start" className="w-fit">
                  <AvatarDetails
                    name={name}
                    description={name.toLowerCase().replace(" ", ".") + "@example.com"}
                  />
                </HoverCardContent>
              </HoverCard>
              <Select defaultValue={initialRole}>
                <SelectTrigger
                  size="sm"
                  className="ms-auto w-24 shrink-0"
                  aria-label={"Role for " + name}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {roles.map((role) => (
                    <SelectItem key={role} value={role}>
                      {role}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}
