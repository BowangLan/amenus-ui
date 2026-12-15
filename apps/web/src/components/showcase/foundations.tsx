import { Plus } from "lucide-react"
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
} from "@amenus/ui/components/avatar"
import { Badge } from "@amenus/ui/components/badge"
import { Button } from "@amenus/ui/components/button"
import {
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
} from "@amenus/ui/components/button-group"
import { DirectionProvider, useDirection } from "@amenus/ui/components/direction"
import { Kbd, KbdGroup } from "@amenus/ui/components/kbd"
import { Separator } from "@amenus/ui/components/separator"
import { StatusBadge } from "@amenus/ui/components/status-badge"
import { Toggle } from "@amenus/ui/components/toggle"
import { ToggleGroup, ToggleGroupItem } from "@amenus/ui/components/toggle-group"

import type { ShowcaseItem } from "./showcase-card"

function DirectionBox({ label }: { label: string }) {
  const dir = useDirection()
  return (
    <div
      dir={dir}
      className="flex items-center justify-between gap-4 rounded-lg border px-4 py-3 text-sm"
    >
      <span>{label}</span>
      <Badge variant="outline">{dir.toUpperCase()}</Badge>
    </div>
  )
}

export const foundationsItems: ShowcaseItem[] = [
  {
    id: "status-badge",
    title: "Status Badge",
    category: "foundations",
    status: "published",
    variants: [
      {
        label: "Tones",
        render: () => (
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge tone="neutral">Neutral</StatusBadge>
            <StatusBadge tone="success">Success</StatusBadge>
            <StatusBadge tone="warning">Warning</StatusBadge>
          </div>
        ),
      },
    ],
  },
  {
    id: "avatar",
    title: "Avatar",
    category: "foundations",
    variants: [
      {
        label: "Sizes",
        render: () => (
          <div className="flex flex-wrap items-center gap-4">
            <Avatar size="sm">
              <AvatarFallback>SM</AvatarFallback>
            </Avatar>
            <Avatar size="default">
              <AvatarFallback>MD</AvatarFallback>
            </Avatar>
            <Avatar size="lg">
              <AvatarFallback>LG</AvatarFallback>
            </Avatar>
          </div>
        ),
      },
      {
        label: "With badge",
        render: () => (
          <div className="flex flex-wrap items-center gap-4">
            <Avatar size="sm">
              <AvatarFallback>SM</AvatarFallback>
              <AvatarBadge className="bg-emerald-500" />
            </Avatar>
            <Avatar>
              <AvatarFallback>AM</AvatarFallback>
              <AvatarBadge className="bg-emerald-500" />
            </Avatar>
            <Avatar size="lg">
              <AvatarFallback>LG</AvatarFallback>
              <AvatarBadge className="bg-amber-500" />
            </Avatar>
          </div>
        ),
      },
      {
        label: "Group",
        render: () => (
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
        ),
      },
    ],
  },
  {
    id: "badge",
    title: "Badge",
    category: "foundations",
    variants: [
      {
        label: "Variants",
        render: () => (
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="default">Default</Badge>
            <Badge variant="secondary">Secondary</Badge>
            <Badge variant="outline">Outline</Badge>
            <Badge variant="destructive">Destructive</Badge>
            <Badge variant="ghost">Ghost</Badge>
            <Badge variant="link">Link</Badge>
            <Badge variant="soft" intent="success">
              Completed
            </Badge>
            <Badge variant="outline" intent="warning">
              Needs review
            </Badge>
          </div>
        ),
      },
    ],
  },
  {
    id: "button",
    title: "Button",
    category: "foundations",
    variants: [
      {
        label: "Variants",
        render: () => (
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="default">Default</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="ghost">
              <Plus data-icon="inline-start" />
              New issue
            </Button>
            <Button variant="destructive">Destructive</Button>
            <Button variant="link">Link</Button>
          </div>
        ),
      },
      {
        label: "Corner roles",
        render: () => (
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" radiusRole="action">
              Save view
            </Button>
            <Button variant="outline" radiusRole="picker">
              Choose view
            </Button>
          </div>
        ),
      },
      {
        label: "Sizes",
        render: () => (
          <div className="flex flex-wrap items-center gap-2">
            <Button size="xs">Extra small</Button>
            <Button size="sm">Small</Button>
            <Button size="default">Default</Button>
            <Button size="lg">Large</Button>
          </div>
        ),
      },
      {
        label: "Icon sizes",
        render: () => (
          <div className="flex flex-wrap items-center gap-2">
            {(["xs", "sm", "default", "lg"] as const).map((size) => (
              <Button
                key={size}
                iconOnly
                size={size}
                variant="outline"
                aria-label={`Add (${size})`}
              >
                <Plus />
              </Button>
            ))}
          </div>
        ),
      },
      {
        label: "Intent and emphasis",
        render: () => (
          <div className="flex flex-wrap items-center gap-2">
            <Button intent="accent" variant="solid">
              Create
            </Button>
            <Button intent="danger" variant="outline">
              Remove
            </Button>
            <Button intent="danger" variant="soft">
              Discard
            </Button>
            <Button intent="danger" variant="solid">
              Delete
            </Button>
          </div>
        ),
      },
      {
        label: "Disabled",
        render: () => (
          <div className="flex flex-wrap items-center gap-2">
            <Button disabled>Default</Button>
            <Button variant="secondary" disabled>
              Secondary
            </Button>
            <Button variant="outline" disabled>
              Outline
            </Button>
            <Button variant="destructive" disabled>
              Destructive
            </Button>
          </div>
        ),
      },
    ],
  },
  {
    id: "button-group",
    title: "Button Group",
    category: "foundations",
    variants: [
      {
        label: "Horizontal",
        render: () => (
          <ButtonGroup orientation="horizontal">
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
        label: "Vertical",
        render: () => (
          <ButtonGroup orientation="vertical">
            <Button variant="outline" size="sm">
              Zoom in
            </Button>
            <ButtonGroupSeparator orientation="horizontal" />
            <Button variant="outline" size="sm">
              Reset
            </Button>
            <ButtonGroupSeparator orientation="horizontal" />
            <Button variant="outline" size="sm">
              Zoom out
            </Button>
          </ButtonGroup>
        ),
      },
      {
        label: "With label",
        render: () => (
          <ButtonGroup aria-label="Export format">
            <ButtonGroupText>Export</ButtonGroupText>
            <Button variant="outline">CSV</Button>
            <Button variant="outline">PDF</Button>
          </ButtonGroup>
        ),
      },
    ],
  },
  {
    id: "direction",
    title: "Direction",
    category: "foundations",
    variants: [
      {
        label: "LTR & RTL",
        render: () => (
          <div className="grid gap-3 sm:grid-cols-2">
            <DirectionProvider direction="ltr">
              <DirectionBox label="Left-to-right content" />
            </DirectionProvider>
            <DirectionProvider direction="rtl">
              <DirectionBox label="محتوى من اليمين إلى اليسار" />
            </DirectionProvider>
          </div>
        ),
      },
    ],
  },
  {
    id: "kbd",
    title: "Kbd",
    category: "foundations",
    variants: [
      {
        label: "Single & Groups",
        render: () => (
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <Kbd>Esc</Kbd>
            <Kbd>Enter</Kbd>
            <KbdGroup>
              <Kbd>⌘</Kbd>
              <Kbd>K</Kbd>
            </KbdGroup>
            <KbdGroup>
              <Kbd>⇧</Kbd>
              <Kbd>⌘</Kbd>
              <Kbd>P</Kbd>
            </KbdGroup>
          </div>
        ),
      },
    ],
  },
  {
    id: "separator",
    title: "Separator",
    category: "foundations",
    variants: [
      {
        label: "Horizontal",
        render: () => (
          <div className="space-y-3 text-sm">
            <p className="font-medium">Section A</p>
            <Separator />
            <p className="text-muted-foreground">Section B</p>
          </div>
        ),
      },
      {
        label: "Vertical",
        render: () => (
          <div className="flex h-5 items-center gap-3 text-sm">
            <span>Overview</span>
            <Separator orientation="vertical" />
            <span>Variants</span>
            <Separator orientation="vertical" />
            <span>Tokens</span>
          </div>
        ),
      },
    ],
  },
  {
    id: "toggle",
    title: "Toggle",
    category: "foundations",
    variants: [
      {
        label: "Variants",
        render: () => (
          <div className="flex flex-wrap items-center gap-2">
            <Toggle variant="default" aria-label="Default toggle">
              Default
            </Toggle>
            <Toggle variant="default" defaultPressed aria-label="Default pressed">
              Pressed
            </Toggle>
            <Toggle variant="outline" aria-label="Outline toggle">
              Outline
            </Toggle>
            <Toggle variant="outline" defaultPressed aria-label="Outline pressed">
              Outline Pressed
            </Toggle>
            <Toggle variant="outline" disabled aria-label="Disabled toggle">
              Disabled
            </Toggle>
          </div>
        ),
      },
      {
        label: "Sizes",
        render: () => (
          <div className="flex flex-wrap items-center gap-2">
            <Toggle variant="outline" size="sm" aria-label="Small">
              Small
            </Toggle>
            <Toggle variant="outline" size="default" aria-label="Default">
              Default
            </Toggle>
            <Toggle variant="outline" size="lg" aria-label="Large">
              Large
            </Toggle>
          </div>
        ),
      },
    ],
  },
  {
    id: "toggle-group",
    title: "Toggle Group",
    category: "foundations",
    variants: [
      {
        label: "Default",
        render: () => (
          <ToggleGroup variant="default" defaultValue={["center"]}>
            <ToggleGroupItem value="left">Left</ToggleGroupItem>
            <ToggleGroupItem value="center">Center</ToggleGroupItem>
            <ToggleGroupItem value="right">Right</ToggleGroupItem>
          </ToggleGroup>
        ),
      },
      {
        label: "Outline",
        render: () => (
          <ToggleGroup variant="outline" defaultValue={["center"]}>
            <ToggleGroupItem value="left">Left</ToggleGroupItem>
            <ToggleGroupItem value="center">Center</ToggleGroupItem>
            <ToggleGroupItem value="right">Right</ToggleGroupItem>
          </ToggleGroup>
        ),
      },
      {
        label: "Joined",
        render: () => (
          <ToggleGroup
            variant="outline"
            spacing={0}
            defaultValue={["week"]}
            aria-label="Time range"
          >
            <ToggleGroupItem value="day">Day</ToggleGroupItem>
            <ToggleGroupItem value="week">Week</ToggleGroupItem>
            <ToggleGroupItem value="month">Month</ToggleGroupItem>
          </ToggleGroup>
        ),
      },
      {
        label: "Sizes",
        render: () => (
          <div className="flex flex-wrap items-center gap-4">
            <ToggleGroup variant="outline" size="sm" defaultValue={["a"]}>
              <ToggleGroupItem value="a">SM</ToggleGroupItem>
              <ToggleGroupItem value="b">B</ToggleGroupItem>
            </ToggleGroup>
            <ToggleGroup variant="outline" size="default" defaultValue={["a"]}>
              <ToggleGroupItem value="a">MD</ToggleGroupItem>
              <ToggleGroupItem value="b">B</ToggleGroupItem>
            </ToggleGroup>
            <ToggleGroup variant="outline" size="lg" defaultValue={["a"]}>
              <ToggleGroupItem value="a">LG</ToggleGroupItem>
              <ToggleGroupItem value="b">B</ToggleGroupItem>
            </ToggleGroup>
          </div>
        ),
      },
    ],
  },
]
