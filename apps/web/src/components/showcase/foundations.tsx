import { useState } from "react"
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
} from "@amenus/ui/components/avatar"
import { Badge } from "@amenus/ui/components/badge"
import { Button } from "@amenus/ui/components/button"
import { ButtonGroup, ButtonGroupSeparator } from "@amenus/ui/components/button-group"
import { DirectionProvider, useDirection } from "@amenus/ui/components/direction"
import { Kbd, KbdGroup } from "@amenus/ui/components/kbd"
import { Separator } from "@amenus/ui/components/separator"
import { StatusBadge } from "@amenus/ui/components/status-badge"
import { Toggle } from "@amenus/ui/components/toggle"
import { ToggleGroup, ToggleGroupItem } from "@amenus/ui/components/toggle-group"

import type { ShowcaseItem } from "./showcase-card"

function DirectionDemo() {
  const [dir, setDir] = useState<"ltr" | "rtl">("ltr")
  return (
    <DirectionProvider direction={dir}>
      <DirectionPreview onToggle={() => setDir((d) => (d === "ltr" ? "rtl" : "ltr"))} />
    </DirectionProvider>
  )
}

function DirectionPreview({ onToggle }: { onToggle: () => void }) {
  const dir = useDirection()
  return (
    <div
      dir={dir}
      className="flex items-center justify-between gap-3 rounded-lg border p-3 text-sm"
    >
      <span>
        Active direction: <strong>{dir.toUpperCase()}</strong>
      </span>
      <Button size="sm" variant="outline" onClick={onToggle}>
        Switch to {dir === "ltr" ? "RTL" : "LTR"}
      </Button>
    </div>
  )
}

export const foundationsItems: ShowcaseItem[] = [
  {
    id: "status-badge",
    title: "Status Badge",
    category: "foundations",
    status: "published",
    render: () => (
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge>Draft</StatusBadge>
        <StatusBadge tone="success">Published</StatusBadge>
        <StatusBadge tone="warning">Pending</StatusBadge>
        <a
          className="text-muted-foreground ml-auto text-xs underline underline-offset-4"
          href="/r/status-badge.json"
        >
          JSON
        </a>
      </div>
    ),
  },
  {
    id: "avatar",
    title: "Avatar",
    category: "foundations",
    render: () => (
      <div className="flex flex-wrap items-center gap-4">
        <Avatar>
          <AvatarFallback>AM</AvatarFallback>
          <AvatarBadge className="bg-emerald-500" />
        </Avatar>
        <AvatarGroup>
          <Avatar>
            <AvatarFallback>AL</AvatarFallback>
          </Avatar>
          <Avatar>
            <AvatarFallback>BK</AvatarFallback>
          </Avatar>
          <Avatar>
            <AvatarFallback>CN</AvatarFallback>
          </Avatar>
          <AvatarGroupCount>+4</AvatarGroupCount>
        </AvatarGroup>
      </div>
    ),
  },
  {
    id: "badge",
    title: "Badge",
    category: "foundations",
    render: () => (
      <div className="flex flex-wrap gap-2">
        <Badge>Default</Badge>
        <Badge variant="secondary">Secondary</Badge>
        <Badge variant="outline">Outline</Badge>
        <Badge variant="destructive">Destructive</Badge>
      </div>
    ),
  },
  {
    id: "button",
    title: "Button",
    category: "foundations",
    render: () => (
      <div className="flex flex-wrap gap-2">
        <Button>Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="destructive">Destructive</Button>
      </div>
    ),
  },
  {
    id: "button-group",
    title: "Button Group",
    category: "foundations",
    render: () => (
      <ButtonGroup>
        <Button variant="outline" size="sm">
          Archive
        </Button>
        <ButtonGroupSeparator />
        <Button variant="outline" size="sm">
          Report
        </Button>
        <ButtonGroupSeparator />
        <Button variant="outline" size="sm">
          Snooze
        </Button>
      </ButtonGroup>
    ),
  },
  {
    id: "direction",
    title: "Direction",
    category: "foundations",
    render: () => <DirectionDemo />,
  },
  {
    id: "kbd",
    title: "Kbd",
    category: "foundations",
    render: () => (
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <KbdGroup>
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
        </KbdGroup>
        <KbdGroup>
          <Kbd>⇧</Kbd>
          <Kbd>⌘</Kbd>
          <Kbd>P</Kbd>
        </KbdGroup>
        <Kbd>Esc</Kbd>
      </div>
    ),
  },
  {
    id: "separator",
    title: "Separator",
    category: "foundations",
    render: () => (
      <div className="space-y-3 text-sm">
        <div>
          <p className="font-medium">Amenus UI</p>
          <p className="text-muted-foreground text-xs">Base UI primitives for shadcn.</p>
        </div>
        <Separator />
        <div className="flex h-5 items-center gap-3 text-xs">
          <span>Docs</span>
          <Separator orientation="vertical" />
          <span>Registry</span>
          <Separator orientation="vertical" />
          <span>Source</span>
        </div>
      </div>
    ),
  },
  {
    id: "toggle",
    title: "Toggle",
    category: "foundations",
    render: () => (
      <div className="flex items-center gap-2">
        <Toggle variant="outline" defaultPressed aria-label="Toggle bold">
          B
        </Toggle>
        <Toggle variant="outline" aria-label="Toggle italic">
          I
        </Toggle>
        <Toggle variant="outline" aria-label="Toggle underline">
          U
        </Toggle>
      </div>
    ),
  },
  {
    id: "toggle-group",
    title: "Toggle Group",
    category: "foundations",
    render: () => (
      <ToggleGroup variant="outline" defaultValue={["center"]}>
        <ToggleGroupItem value="left" aria-label="Align left">
          Left
        </ToggleGroupItem>
        <ToggleGroupItem value="center" aria-label="Align center">
          Center
        </ToggleGroupItem>
        <ToggleGroupItem value="right" aria-label="Align right">
          Right
        </ToggleGroupItem>
      </ToggleGroup>
    ),
  },
]
