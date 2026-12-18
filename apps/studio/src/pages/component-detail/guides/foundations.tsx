import { useState } from "react"
import {
  AlignLeft,
  AlignRight,
  Archive,
  Check,
  Copy,
  Pin,
  Plus,
  Search,
  Star,
} from "@amenus/ui/lib/icons"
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
import { Spinner } from "@amenus/ui/components/spinner"
import { StatusBadge } from "@amenus/ui/components/status-badge"
import { Toggle } from "@amenus/ui/components/toggle"
import { ToggleGroup, ToggleGroupItem } from "@amenus/ui/components/toggle-group"

import type { ComponentGuide } from "./types"

function AsyncSaveExample() {
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  function handleSave() {
    setSaving(true)
    setSaved(false)
    setTimeout(() => {
      setSaving(false)
      setSaved(true)
    }, 800)
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button onClick={handleSave} disabled={saving}>
        {saving ? (
          <>
            <Spinner /> Saving…
          </>
        ) : saved ? (
          <>
            <Check /> Saved
          </>
        ) : (
          "Save changes"
        )}
      </Button>
      <Button variant="outline" onClick={() => setSaved(false)}>
        Discard
      </Button>
      <Button variant="destructive">Delete project</Button>
    </div>
  )
}

function CopyFormatExample() {
  const [format, setFormat] = useState("CSV")
  const [copied, setCopied] = useState(false)
  return (
    <div className="flex flex-wrap items-center gap-3">
      <ButtonGroup>
        <Button
          variant="outline"
          onClick={() => {
            setCopied(true)
            setTimeout(() => setCopied(false), 1200)
          }}
        >
          {copied ? <Check /> : <Copy />}
          Export {format}
        </Button>
        <ButtonGroupSeparator />
        <Button
          variant="outline"
          onClick={() => setFormat((prev) => (prev === "CSV" ? "JSON" : "CSV"))}
        >
          Switch to {format === "CSV" ? "JSON" : "CSV"}
        </Button>
      </ButtonGroup>
    </div>
  )
}

function DirectionStatus() {
  const dir = useDirection()
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-sm">
      <span className="font-medium">
        {dir === "rtl" ? "إعدادات مساحة العمل" : "Workspace settings"}
      </span>
      <Badge variant="outline">{dir.toUpperCase()}</Badge>
    </div>
  )
}

function DirectionPreview() {
  const [dir, setDir] = useState<"ltr" | "rtl">("ltr")
  return (
    <div className="grid w-full max-w-sm gap-3">
      <div className="flex items-center gap-2">
        <Button
          size="sm"
          variant={dir === "ltr" ? "secondary" : "outline"}
          onClick={() => setDir("ltr")}
        >
          <AlignLeft /> LTR
        </Button>
        <Button
          size="sm"
          variant={dir === "rtl" ? "secondary" : "outline"}
          onClick={() => setDir("rtl")}
        >
          <AlignRight /> RTL
        </Button>
      </div>
      <DirectionProvider direction={dir}>
        <div dir={dir}>
          <DirectionStatus />
        </div>
      </DirectionProvider>
    </div>
  )
}

function TogglePinExample() {
  const [pinned, setPinned] = useState(true)
  const [starred, setStarred] = useState(false)
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Toggle variant="outline" pressed={pinned} onPressedChange={setPinned}>
        <Pin />
        {pinned ? "Pinned" : "Pin thread"}
      </Toggle>
      <Toggle variant="star" pressed={starred} onPressedChange={setStarred} aria-label="Star">
        <Star />
        {starred ? "Starred" : "Star"}
      </Toggle>
    </div>
  )
}

function ToggleGroupRangeExample() {
  const [range, setRange] = useState(["30d"])
  return (
    <div className="flex flex-wrap items-center gap-3">
      <ToggleGroup
        variant="outline"
        value={range}
        onValueChange={(next) => next.length && setRange(next)}
      >
        <ToggleGroupItem value="7d">7d</ToggleGroupItem>
        <ToggleGroupItem value="30d">30d</ToggleGroupItem>
        <ToggleGroupItem value="90d">90d</ToggleGroupItem>
      </ToggleGroup>
      <span className="text-xs text-muted-foreground">Showing last {range[0]}</span>
    </div>
  )
}

export const foundationsGuides: Record<string, ComponentGuide> = {
  "status-badge": {
    summary:
      "Compact semantic status indicator backed by neutral, success, and warning tokens across every design system profile.",
    useCases: [
      {
        title: "Deployment environment status",
        description: "Pair status badges with release labels in headers or compact table cells.",
        preview: () => (
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge tone="success">Production</StatusBadge>
            <StatusBadge tone="warning">Building</StatusBadge>
            <StatusBadge tone="neutral">Queued</StatusBadge>
          </div>
        ),
        code: `import { StatusBadge } from "@amenus/ui/components/status-badge"

export function DeploymentStatus() {
  return (
    <div className="flex items-center gap-2">
      <StatusBadge tone="success">Production</StatusBadge>
      <StatusBadge tone="warning">Building</StatusBadge>
      <StatusBadge tone="neutral">Queued</StatusBadge>
    </div>
  )
}`,
      },
    ],
  },
  avatar: {
    summary:
      "Profile image and initials fallback with presence badges, interactive buttons, and stacked member groups.",
    useCases: [
      {
        title: "Collaborator stack with presence",
        description: "Show active teammates and overflow count in a document or project header.",
        preview: () => (
          <div className="flex flex-wrap items-center gap-4">
            <Avatar>
              <AvatarFallback colorIndex={0}>AL</AvatarFallback>
              <AvatarBadge />
            </Avatar>
            <AvatarGroup>
              <Avatar size="sm">
                <AvatarFallback colorIndex={1}>MK</AvatarFallback>
              </Avatar>
              <Avatar size="sm">
                <AvatarFallback colorIndex={2}>SR</AvatarFallback>
              </Avatar>
              <Avatar size="sm">
                <AvatarFallback colorIndex={3}>JD</AvatarFallback>
              </Avatar>
              <AvatarGroupCount>+4</AvatarGroupCount>
            </AvatarGroup>
          </div>
        ),
        code: `import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
} from "@amenus/ui/components/avatar"

export function Collaborators() {
  return (
    <div className="flex items-center gap-4">
      <Avatar>
        <AvatarFallback colorIndex={0}>AL</AvatarFallback>
        <AvatarBadge />
      </Avatar>
      <AvatarGroup>
        <Avatar size="sm"><AvatarFallback colorIndex={1}>MK</AvatarFallback></Avatar>
        <Avatar size="sm"><AvatarFallback colorIndex={2}>SR</AvatarFallback></Avatar>
        <Avatar size="sm"><AvatarFallback colorIndex={3}>JD</AvatarFallback></Avatar>
        <AvatarGroupCount>+4</AvatarGroupCount>
      </AvatarGroup>
    </div>
  )
}`,
      },
    ],
  },
  badge: {
    summary:
      "Inline metadata pill for categories, version tags, and tabular counters that adapts to each profile's radius and scale.",
    anatomyPreview: () => (
      <Badge variant="secondary">
        <Check /> Verified
      </Badge>
    ),
    useCases: [
      {
        title: "Release tags and unread counters",
        description: "Combine semantic variants with tabular figures for crisp counts and labels.",
        preview: () => (
          <div className="flex flex-wrap items-center gap-2">
            <Badge>v2.4.0</Badge>
            <Badge variant="secondary">Beta</Badge>
            <Badge variant="outline">12 open</Badge>
            <Badge variant="destructive">3 failed</Badge>
          </div>
        ),
        code: `import { Badge } from "@amenus/ui/components/badge"

export function ReleaseTags() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge>v2.4.0</Badge>
      <Badge variant="secondary">Beta</Badge>
      <Badge variant="outline">12 open</Badge>
      <Badge variant="destructive">3 failed</Badge>
    </div>
  )
}`,
      },
    ],
  },
  button: {
    summary:
      "Primary command control supporting emphasis variants, semantic intents, paired control sizes, icon-only squares, and picker/inline sub-variants.",
    anatomyPreview: () => (
      <Button>
        <Plus /> New project
      </Button>
    ),
    useCases: [
      {
        title: "Form action bar with async feedback",
        description:
          "Pair a primary submit action with an outline cancel button and a soft destructive option.",
        preview: () => <AsyncSaveExample />,
        code: `import { useState } from "react"
import { Button } from "@amenus/ui/components/button"
import { Spinner } from "@amenus/ui/components/spinner"
import { Check } from "@amenus/ui/lib/icons"

export function SaveActionBar() {
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  function handleSave() {
    setSaving(true)
    setSaved(false)
    setTimeout(() => {
      setSaving(false)
      setSaved(true)
    }, 800)
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button onClick={handleSave} disabled={saving}>
        {saving ? <><Spinner /> Saving…</> : saved ? <><Check /> Saved</> : "Save changes"}
      </Button>
      <Button variant="outline" onClick={() => setSaved(false)}>
        Discard
      </Button>
      <Button variant="destructive">Delete project</Button>
    </div>
  )
}`,
      },
    ],
  },
  "button-group": {
    summary:
      "Joins related buttons along a horizontal or vertical axis with single shared seams and mirrored logical corners in RTL.",
    useCases: [
      {
        title: "Split export action",
        description:
          "Group a primary export trigger with a format switcher separated by a crisp seam.",
        preview: () => <CopyFormatExample />,
        code: `import { useState } from "react"
import { Button } from "@amenus/ui/components/button"
import { ButtonGroup, ButtonGroupSeparator } from "@amenus/ui/components/button-group"
import { Check, Copy } from "@amenus/ui/lib/icons"

export function ExportAction() {
  const [format, setFormat] = useState("CSV")
  const [copied, setCopied] = useState(false)

  return (
    <ButtonGroup>
      <Button
        variant="outline"
        onClick={() => {
          setCopied(true)
          setTimeout(() => setCopied(false), 1200)
        }}
      >
        {copied ? <Check /> : <Copy />}
        Export {format}
      </Button>
      <ButtonGroupSeparator />
      <Button
        variant="outline"
        onClick={() => setFormat((prev) => (prev === "CSV" ? "JSON" : "CSV"))}
      >
        Switch to {format === "CSV" ? "JSON" : "CSV"}
      </Button>
    </ButtonGroup>
  )
}`,
      },
    ],
  },
  direction: {
    summary:
      "Context provider and hook for propagating left-to-right or right-to-left writing direction to Base UI primitives and logical styles.",
    useCases: [
      {
        title: "Localized RTL subtree",
        description:
          "Scope writing direction to a preview or localized panel without changing the whole page.",
        preview: () => <DirectionPreview />,
        code: `import { useState } from "react"
import { DirectionProvider, useDirection } from "@amenus/ui/components/direction"
import { Button } from "@amenus/ui/components/button"
import { Badge } from "@amenus/ui/components/badge"

function DirectionBanner() {
  const dir = useDirection()
  return (
    <div className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm">
      <span>{dir === "rtl" ? "إعدادات مساحة العمل" : "Workspace settings"}</span>
      <Badge variant="outline">{dir.toUpperCase()}</Badge>
    </div>
  )
}

export function LocalizedPanel() {
  const [dir, setDir] = useState<"ltr" | "rtl">("ltr")
  return (
    <DirectionProvider direction={dir}>
      <div dir={dir} className="grid gap-3">
        <Button size="sm" variant="outline" onClick={() => setDir(dir === "ltr" ? "rtl" : "ltr")}>
          Toggle {dir.toUpperCase()}
        </Button>
        <DirectionBanner />
      </div>
    </DirectionProvider>
  )
}`,
      },
    ],
  },
  kbd: {
    summary:
      "Keyboard shortcut cap and grouped keycap sequence that automatically hides on coarse-pointer touch devices.",
    useCases: [
      {
        title: "Command trigger with shortcut hint",
        description: "Display platform shortcut chords inside search triggers or action menus.",
        preview: () => (
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="outline" className="gap-3">
              <Search />
              <span>Quick search</span>
              <KbdGroup>
                <Kbd>⌘</Kbd>
                <Kbd>K</Kbd>
              </KbdGroup>
            </Button>
            <Button variant="ghost" className="gap-2">
              <Archive />
              <span>Archive</span>
              <Kbd>E</Kbd>
            </Button>
          </div>
        ),
        code: `import { Button } from "@amenus/ui/components/button"
import { Kbd, KbdGroup } from "@amenus/ui/components/kbd"
import { Search } from "@amenus/ui/lib/icons"

export function SearchTrigger() {
  return (
    <Button variant="outline" className="gap-3">
      <Search />
      <span>Quick search</span>
      <KbdGroup>
        <Kbd>⌘</Kbd>
        <Kbd>K</Kbd>
      </KbdGroup>
    </Button>
  )
}`,
      },
    ],
  },
  separator: {
    summary:
      "Visual and semantic hairline divider separating content groups horizontally or inline metadata vertically.",
    useCases: [
      {
        title: "Inline metadata bar",
        description: "Divide compact stats or toolbar groups without adding visual heaviness.",
        preview: () => (
          <div className="grid w-full max-w-sm gap-2.5 text-sm">
            <div>
              <p className="font-medium">Amenus Design System</p>
              <p className="text-xs text-muted-foreground">
                How Profile JSON, the translator, and components fit together.
              </p>
            </div>
            <Separator />
            <div className="flex h-4 items-center gap-3 text-xs text-muted-foreground">
              <span>64 components</span>
              <Separator orientation="vertical" />
              <span>16 blocks</span>
              <Separator orientation="vertical" />
              <span>8 profiles</span>
            </div>
          </div>
        ),
        code: `import { Separator } from "@amenus/ui/components/separator"

export function MetadataStrip() {
  return (
    <div className="grid gap-2.5 text-sm">
      <p className="font-medium">Amenus Design System</p>
      <Separator />
      <div className="flex h-4 items-center gap-3 text-xs text-muted-foreground">
        <span>64 components</span>
        <Separator orientation="vertical" />
        <span>16 blocks</span>
        <Separator orientation="vertical" />
        <span>8 profiles</span>
      </div>
    </div>
  )
}`,
      },
    ],
  },
  toggle: {
    summary:
      "Two-state pressable button for binary formatting, pinning, starring, or bookmarking actions.",
    useCases: [
      {
        title: "Pin and star toolbar controls",
        description: "Reflect pressed state with profile-managed surfaces and icon fills.",
        preview: () => <TogglePinExample />,
        code: `import { useState } from "react"
import { Toggle } from "@amenus/ui/components/toggle"
import { Pin, Star } from "@amenus/ui/lib/icons"

export function ThreadActions() {
  const [pinned, setPinned] = useState(true)
  const [starred, setStarred] = useState(false)

  return (
    <div className="flex items-center gap-2">
      <Toggle variant="outline" pressed={pinned} onPressedChange={setPinned}>
        <Pin />
        {pinned ? "Pinned" : "Pin thread"}
      </Toggle>
      <Toggle variant="star" pressed={starred} onPressedChange={setStarred}>
        <Star />
        {starred ? "Starred" : "Star"}
      </Toggle>
    </div>
  )
}`,
      },
    ],
  },
  "toggle-group": {
    summary:
      "Coordinated set of single- or multi-select toggle buttons with shared logical seams for time ranges, alignments, and view modes.",
    useCases: [
      {
        title: "Analytics time range selector",
        description: "Switch between preset date windows while keeping one option active.",
        preview: () => <ToggleGroupRangeExample />,
        code: `import { useState } from "react"
import { ToggleGroup, ToggleGroupItem } from "@amenus/ui/components/toggle-group"

export function TimeRangePicker() {
  const [range, setRange] = useState(["30d"])

  return (
    <ToggleGroup
      variant="outline"
      value={range}
      onValueChange={(next) => next.length && setRange(next)}
    >
      <ToggleGroupItem value="7d">7d</ToggleGroupItem>
      <ToggleGroupItem value="30d">30d</ToggleGroupItem>
      <ToggleGroupItem value="90d">90d</ToggleGroupItem>
    </ToggleGroup>
  )
}`,
      },
    ],
  },
}
