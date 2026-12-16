import { useState } from "react"
import { Badge } from "@amenus/ui/components/badge"
import { Bubble, BubbleContent, BubbleGroup } from "@amenus/ui/components/bubble"
import { Button } from "@amenus/ui/components/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@amenus/ui/components/card"
import { Checkbox } from "@amenus/ui/components/checkbox"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@amenus/ui/components/dialog"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@amenus/ui/components/dropdown-menu"
import { InputGroup, InputGroupInput } from "@amenus/ui/components/input-group"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
} from "@amenus/ui/components/item"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@amenus/ui/components/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@amenus/ui/components/select"
import { overlaySurfaceMeta } from "@amenus/ui/lib/foundation-meta"
import {
  Archive,
  ArrowUp,
  ChevronDown,
  Copy,
  Link,
  MoreHorizontal,
  Share,
  SlidersHorizontal,
} from "@amenus/ui/lib/icons"
import { assertValidProfile, DesignSystem, type Profile } from "@amenus/ui/system"
import linearJson from "@amenus/ui/system/profiles/linear.json"
import neutralJson from "@amenus/ui/system/profiles/neutral.json"
import {
  Callout,
  CodeSnippet,
  Example,
  InlineCode,
  ReferenceTable,
  Section,
  Subsection,
} from "../parts"

assertValidProfile(neutralJson)
assertValidProfile(linearJson)

const profiles: Record<"neutral" | "linear", Profile> = {
  neutral: neutralJson,
  linear: linearJson,
}

type ProfileId = keyof typeof profiles

function CardFrameComparisonDemo() {
  const [compact, setCompact] = useState(false)

  return (
    <Example
      title='Card frame modes: "ring" (Neutral) vs. "raised" (Linear)'
      caption="Two isolated <DesignSystem> scopes render the exact same Card JSX, .ui-content-frame, and .ui-content-divider markup."
      align="stretch"
      toolbar={
        <div className="flex items-center gap-1">
          <Button
            size="xs"
            variant={!compact ? "solid" : "outline"}
            aria-pressed={!compact}
            onClick={() => setCompact(false)}
          >
            default
          </Button>
          <Button
            size="xs"
            variant={compact ? "solid" : "outline"}
            aria-pressed={compact}
            onClick={() => setCompact(true)}
          >
            size=&quot;sm&quot;
          </Button>
        </div>
      }
      code={`<div className="grid gap-(--ui-space-group) @md:grid-cols-2">
  <DesignSystem scopeId="card-neutral" profile={neutralProfile}>
    <Card size="${compact ? "sm" : "default"}">
      <CardHeader>
        <CardTitle>Release status</CardTitle>
        <CardDescription>frame.mode = "ring"</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="ui-content-frame rounded-lg">
          <div className="ui-content-divider px-(--ui-space-group) py-(--ui-space-inline)">…</div>
        </div>
      </CardContent>
    </Card>
  </DesignSystem>

  <DesignSystem scopeId="card-linear" profile={linearProfile}>
    <Card size="${compact ? "sm" : "default"}">…</Card>
  </DesignSystem>
</div>`}
    >
      <div className="grid grid-cols-1 gap-(--ui-space-section) @lg:grid-cols-2">
        {(
          [
            {
              id: "neutral" as const,
              scopeId: "docs-surfaces-card-neutral",
              heading: "Neutral base",
              modeBadge: 'mode: "ring"',
              detail: "1px ringColor border, 12px radius, shadow: none.",
              borderNote: "1px contentBorder",
            },
            {
              id: "linear" as const,
              scopeId: "docs-surfaces-card-linear",
              heading: "Linear",
              modeBadge: 'mode: "raised"',
              detail: "Inset thinPixel outline (0.5px @ 2dppx), 10px radius, shadowLow.",
              borderNote: "thinPixel hairline",
            },
          ] as const
        ).map((entry) => (
          <DesignSystem
            key={entry.id}
            scopeId={entry.scopeId}
            profile={profiles[entry.id]}
            className="grid gap-(--ui-space-inline) rounded-xl border bg-background p-(--ui-space-section) text-foreground"
          >
            <div className="flex items-center justify-between gap-(--ui-space-inline)">
              <span className="text-xs font-semibold text-foreground">{entry.heading}</span>
              <Badge variant="soft" intent="neutral">
                {entry.modeBadge}
              </Badge>
            </div>

            <Card size={compact ? "sm" : "default"}>
              <CardHeader>
                <CardTitle>Release pipeline</CardTitle>
                <CardDescription>{entry.detail}</CardDescription>
                <CardAction>
                  <Badge variant="soft" intent="success">
                    Healthy
                  </Badge>
                </CardAction>
              </CardHeader>
              <CardContent>
                <div className="ui-content-frame overflow-hidden rounded-lg text-xs">
                  <div className="ui-content-divider flex items-center justify-between px-(--ui-space-group) py-(--ui-space-inline)">
                    <span className="text-muted-foreground">.ui-content-divider</span>
                    <span className="font-mono text-foreground">{entry.borderNote}</span>
                  </div>
                  <div className="flex items-center justify-between px-(--ui-space-group) py-(--ui-space-inline)">
                    <span className="text-muted-foreground">Card density</span>
                    <span className="font-mono text-foreground">
                      {compact ? 'size="sm" (12px)' : 'size="default" (16px)'}
                    </span>
                  </div>
                </div>
              </CardContent>
              <CardFooter plain>
                <Button size="sm" variant="outline">
                  Inspect JSON
                </Button>
                <Button size="sm" variant="solid" className="ms-auto">
                  Deploy
                </Button>
              </CardFooter>
            </Card>
          </DesignSystem>
        ))}
      </div>
    </Example>
  )
}

function ScopedOverlaysPlayground() {
  const [profileId, setProfileId] = useState<ProfileId>("linear")
  const [compactRows, setCompactRows] = useState(true)
  const [showShortcuts, setShowShortcuts] = useState(true)
  const [sortBy, setSortBy] = useState("priority")
  const [environment, setEnvironment] = useState("production")
  const [lastEvent, setLastEvent] = useState(
    "Switch Neutral ↔ Linear, then open DropdownMenu and Select to compare scoped portals.",
  )

  const active = profiles[profileId]
  const menu = active.components.actionMenu

  return (
    <Example
      title="Scoped Overlay & Portal Playground"
      caption="Wrapped in <DesignSystem scopeId='docs-surfaces-overlay'>. DropdownMenu and Select portal into the scoped host via useDesignSystemPortalContainer()."
      align="stretch"
      toolbar={
        <div className="flex items-center gap-1">
          {(["neutral", "linear"] as const).map((id) => (
            <Button
              key={id}
              size="xs"
              variant={profileId === id ? "solid" : "outline"}
              aria-pressed={profileId === id}
              onClick={() => {
                setProfileId(id)
                setLastEvent(`Switched scoped overlays to ${profiles[id].name}`)
              }}
            >
              {profiles[id].name}
            </Button>
          ))}
        </div>
      }
      code={`<DesignSystem scopeId="docs-surfaces-overlay" profile={${profileId}Profile}>
  <DropdownMenu>
    <DropdownMenuTrigger render={<Button variant="outline" />}>
      Action menu <ChevronDown />
    </DropdownMenuTrigger>
    <DropdownMenuContent>
      <DropdownMenuGroup>
        <DropdownMenuLabel>Workspace view</DropdownMenuLabel>
        <DropdownMenuCheckboxItem checked={compactRows} onCheckedChange={setCompactRows}>
          Compact rows
        </DropdownMenuCheckboxItem>
      </DropdownMenuGroup>
      <DropdownMenuSeparator />
      <DropdownMenuRadioGroup value={sortBy} onValueChange={setSortBy}>
        <DropdownMenuRadioItem value="priority">Sort by priority</DropdownMenuRadioItem>
        <DropdownMenuRadioItem value="updated">Sort by updated</DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
      <DropdownMenuSeparator />
      <DropdownMenuSub>
        <DropdownMenuSubTrigger><Share /> Export</DropdownMenuSubTrigger>
        <DropdownMenuSubContent>
          <DropdownMenuItem>Profile JSON</DropdownMenuItem>
          <DropdownMenuItem>Emitted CSS</DropdownMenuItem>
        </DropdownMenuSubContent>
      </DropdownMenuSub>
      <DropdownMenuSeparator />
      <DropdownMenuItem variant="destructive"><Archive /> Archive</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>

  <Select value={environment} onValueChange={setEnvironment}>
    <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
    <SelectContent>
      <SelectItem value="production">Production</SelectItem>
      <SelectItem value="staging">Staging</SelectItem>
    </SelectContent>
  </Select>
</DesignSystem>`}
    >
      <DesignSystem
        scopeId="docs-surfaces-overlay"
        profile={active}
        className="grid gap-(--ui-space-group) rounded-xl border bg-background p-(--ui-space-section) text-foreground"
      >
        <div className="flex flex-wrap items-center justify-center gap-(--ui-space-inline)">
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="outline" />}>
              Action menu
              <ChevronDown />
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuGroup>
                <DropdownMenuLabel>Workspace view</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => setLastEvent("Copied profile link")}>
                  <Copy />
                  Copy link
                  <DropdownMenuShortcut>⌘C</DropdownMenuShortcut>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLastEvent("Copied JSON path")}>
                  <Link />
                  Copy token path
                  <DropdownMenuShortcut>⇧⌘C</DropdownMenuShortcut>
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuLabel>Display options</DropdownMenuLabel>
                <DropdownMenuCheckboxItem
                  checked={compactRows}
                  onCheckedChange={(checked) => {
                    setCompactRows(Boolean(checked))
                    setLastEvent(`Compact rows: ${checked ? "on" : "off"}`)
                  }}
                >
                  Compact rows
                </DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem
                  checked={showShortcuts}
                  onCheckedChange={(checked) => {
                    setShowShortcuts(Boolean(checked))
                    setLastEvent(`Key hints: ${checked ? "shown" : "hidden"}`)
                  }}
                >
                  Show key hints
                </DropdownMenuCheckboxItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuLabel>Sort order</DropdownMenuLabel>
                <DropdownMenuRadioGroup
                  value={sortBy}
                  onValueChange={(value) => {
                    setSortBy(String(value))
                    setLastEvent(`Sorted by ${value}`)
                  }}
                >
                  <DropdownMenuRadioItem value="priority">Priority</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="updated">Last updated</DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  <Share />
                  Export tokens
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  <DropdownMenuItem onClick={() => setLastEvent("Exported Profile JSON")}>
                    Profile JSON
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setLastEvent("Exported translated CSS")}>
                    Translated CSS
                  </DropdownMenuItem>
                </DropdownMenuSubContent>
              </DropdownMenuSub>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                onClick={() => setLastEvent("Triggered destructive menu action")}
              >
                <Archive />
                Archive scope
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Select
            value={environment}
            onValueChange={(value) => {
              const next = String(value)
              setEnvironment(next)
              setLastEvent(`Select list picked "${next}" (base .ui-menu geometry)`)
            }}
          >
            <SelectTrigger className="w-36" aria-label="Target environment">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="production">Production</SelectItem>
              <SelectItem value="staging">Staging</SelectItem>
              <SelectItem value="preview">Preview</SelectItem>
            </SelectContent>
          </Select>

          <Popover>
            <PopoverTrigger render={<Button variant="outline" />}>
              <SlidersHorizontal />
              Popover
            </PopoverTrigger>
            <PopoverContent>
              <PopoverHeader>
                <PopoverTitle>Popover surface</PopoverTitle>
                <PopoverDescription>
                  Styled by{" "}
                  <InlineCode>
                    overlayVariants(&#123; surface: &quot;popover&quot; &#125;)
                  </InlineCode>{" "}
                  using <InlineCode>color.popover</InlineCode>,{" "}
                  <InlineCode>shadow.popup</InlineCode>, and <InlineCode>radius.popup</InlineCode>.
                </PopoverDescription>
              </PopoverHeader>
            </PopoverContent>
          </Popover>

          <Dialog>
            <DialogTrigger render={<Button variant="solid" />}>Open dialog</DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Dialog modal surface</DialogTitle>
                <DialogDescription>
                  Centered modal reading <InlineCode>color.popover</InlineCode>,{" "}
                  <InlineCode>shadow.dialog</InlineCode>, <InlineCode>radius.dialog</InlineCode>,
                  and <InlineCode>color.backdrop</InlineCode>.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
                <DialogClose
                  render={<Button variant="solid" />}
                  onClick={() => setLastEvent("Confirmed dialog modal")}
                >
                  Confirm
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-(--ui-space-inline) rounded-lg border bg-muted/40 px-(--ui-space-group) py-(--ui-space-inline) text-xs">
          <div className="flex flex-wrap items-center gap-(--ui-space-tight) font-mono text-[11px] text-muted-foreground">
            <span>motion: {menu.motion.mode}</span>
            <span>·</span>
            <span>submenu: {menu.submenu.alignment}</span>
            <span>·</span>
            <span>label: {menu.label.layout}</span>
            <span>·</span>
            <span>divider: {menu.divider.layout}</span>
          </div>
          <output className="text-xs text-muted-foreground">{lastEvent}</output>
        </div>
      </DesignSystem>
    </Example>
  )
}

function InteractiveRowsDemo() {
  const [checked, setChecked] = useState<Record<string, boolean>>({
    schema: true,
    portals: false,
    touch: false,
  })

  const tasks = [
    {
      id: "schema",
      title: "Validate Profile JSON on load",
      detail: "Zero hidden defaults across neutral.json and linear.json",
    },
    {
      id: "portals",
      title: "Audit coarse-pointer compact rows",
      detail: "ui-compact-row enforces a 36px minimum height on touch pointers",
    },
    {
      id: "touch",
      title: "Check row hover transition timing",
      detail: "color.rowHover + motion.rowHoverDuration (150ms Neutral / 0ms Linear)",
    },
  ] as const

  return (
    <Example
      title="Interactive rows & touch-safe compact targets"
      caption="<Item interactive size='compact'> pairs hover/active feedback with a 36px coarse-pointer floor while keeping nested buttons and checkboxes keyboard-accessible."
      align="stretch"
      code={`<ItemGroup className="ui-content-frame rounded-lg p-(--ui-space-tight)">
  <Item interactive size="compact">
    <Checkbox id="row-schema" checked={checked} onCheckedChange={setChecked} />
    <ItemContent>
      <ItemTitle>
        <label htmlFor="row-schema" className="cursor-(--ui-cursor) select-none">
          Validate Profile JSON on load
        </label>
      </ItemTitle>
      <ItemDescription>Zero hidden defaults across profiles</ItemDescription>
    </ItemContent>
    <ItemActions reveal>
      <Button size="xs" variant="ghost" iconOnly aria-label="Row options">
        <MoreHorizontal />
      </Button>
    </ItemActions>
  </Item>
</ItemGroup>`}
    >
      <ItemGroup className="ui-content-frame rounded-lg p-(--ui-space-tight)">
        {tasks.map((task) => {
          const inputId = `docs-surfaces-row-${task.id}`
          const isDone = Boolean(checked[task.id])
          return (
            <Item key={task.id} interactive size="compact">
              <Checkbox
                id={inputId}
                checked={isDone}
                onCheckedChange={(next) =>
                  setChecked((prev) => ({ ...prev, [task.id]: Boolean(next) }))
                }
              />
              <ItemContent>
                <ItemTitle>
                  <label htmlFor={inputId} className="cursor-(--ui-cursor) select-none">
                    {task.title}
                  </label>
                </ItemTitle>
                <ItemDescription>{task.detail}</ItemDescription>
              </ItemContent>
              <ItemActions reveal>
                <Badge variant="soft" intent={isDone ? "success" : "neutral"}>
                  {isDone ? "Done" : "Open"}
                </Badge>
                <Button size="xs" variant="ghost" iconOnly aria-label={`Options for ${task.title}`}>
                  <MoreHorizontal />
                </Button>
              </ItemActions>
            </Item>
          )
        })}
      </ItemGroup>
    </Example>
  )
}

function ConversationSurfaceDemo() {
  const [draft, setDraft] = useState("")
  const [messages, setMessages] = useState([
    {
      id: 1,
      side: "start" as const,
      text: "Consecutive bubbles inside .ui-message-group join their inner corners on the sender's side.",
    },
    {
      id: 2,
      side: "start" as const,
      text: "Notice the tighter logical corner seam between these two incoming bubbles.",
    },
    {
      id: 3,
      side: "end" as const,
      text: "And .ui-composer below coordinates input insets with a primary submit button automatically.",
    },
  ])

  return (
    <Example
      title="Conversation bubbles & composer surface"
      caption=".ui-message-group joins consecutive bubbles using logical radii; InputGroup variant='composer' scopes submit action tokens."
      align="stretch"
      code={`<BubbleGroup>
  <div data-align="start">
    <div className="ui-message-group flex flex-col gap-(--ui-space-detail)">
      <Bubble variant="incoming"><BubbleContent>First message</BubbleContent></Bubble>
      <Bubble variant="incoming"><BubbleContent>Joined follow-up</BubbleContent></Bubble>
    </div>
  </div>
  <div data-align="end" className="flex flex-col items-end">
    <div className="ui-message-group flex flex-col items-end gap-(--ui-space-detail)">
      <Bubble variant="outgoing"><BubbleContent>Reply message</BubbleContent></Bubble>
    </div>
  </div>
</BubbleGroup>

<form onSubmit={handleSubmit}>
  <InputGroup variant="composer">
    <InputGroupInput placeholder="Send a reply…" aria-label="Send a reply" />
    <Button type="submit" iconOnly aria-label="Send"><ArrowUp /></Button>
  </InputGroup>
</form>`}
    >
      <div className="grid w-full max-w-md justify-self-center gap-(--ui-space-group)">
        <BubbleGroup>
          <div data-align="start">
            <div className="ui-message-group flex flex-col gap-(--ui-space-detail)">
              {messages
                .filter((message) => message.side === "start")
                .map((message) => (
                  <Bubble key={message.id} variant="incoming">
                    <BubbleContent>{message.text}</BubbleContent>
                  </Bubble>
                ))}
            </div>
          </div>
          <div data-align="end" className="flex flex-col items-end">
            <div className="ui-message-group flex flex-col items-end gap-(--ui-space-detail)">
              {messages
                .filter((message) => message.side === "end")
                .map((message) => (
                  <Bubble key={message.id} variant="outgoing">
                    <BubbleContent>{message.text}</BubbleContent>
                  </Bubble>
                ))}
            </div>
          </div>
        </BubbleGroup>

        <form
          onSubmit={(event) => {
            event.preventDefault()
            const text = draft.trim()
            if (!text) return
            setMessages((prev) => [...prev, { id: Date.now(), side: "end", text }])
            setDraft("")
          }}
        >
          <InputGroup variant="composer">
            <InputGroupInput
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Send a reply to test corner joining…"
              aria-label="Send a reply"
            />
            <Button type="submit" iconOnly aria-label="Send message">
              <ArrowUp />
            </Button>
          </InputGroup>
        </form>
      </div>
    </Example>
  )
}

export function SurfacesAndOverlaysPage() {
  return (
    <>
      <Section
        id="elevation-and-cards"
        title="Shadows & Card frames"
        description="Profiles declare shadows as structured ShadowLayer arrays and choose Card chrome through a total discriminated union — zero raw box-shadow strings or hidden CSS defaults."
      >
        <p className="text-muted-foreground">
          Instead of embedding CSS shadow syntax inside JSON strings, every elevation role in{" "}
          <InlineCode>shadow.&#123;control, popup, menu, dialog, tooltip&#125;</InlineCode> takes
          either <InlineCode>&quot;none&quot;</InlineCode>, a link like{" "}
          <InlineCode>&quot;&#123;shadow.popup&#125;&quot;</InlineCode>, or an adaptive{" "}
          <InlineCode>ShadowLayer[]</InlineCode> array of{" "}
          <InlineCode>&#123; x, y, blur, spread?, color, inset? &#125;</InlineCode> objects. The
          Translator resolves each layer across light/dark and 1x/2dppx quadrants and emits semantic
          variables bridged into Tailwind via <InlineCode>@theme inline</InlineCode>.
        </p>

        <ReferenceTable
          headers={["JSON path / utility", "Emitted CSS / Tailwind", "Purpose"]}
          rows={[
            [
              <InlineCode key="sc">shadow.control</InlineCode>,
              <InlineCode key="sc-css">--control-shadow · shadow-control</InlineCode>,
              "1–2 layer subtle depth for solid/soft buttons, bordered pickers, and switch thumbs.",
            ],
            [
              <InlineCode key="sp">shadow.popup</InlineCode>,
              <InlineCode key="sp-css">--popup-shadow · shadow-popup</InlineCode>,
              "Floating elevation for Popover and HoverCard, and the default intra-profile link target for menu, dialog, and tooltip.",
            ],
            [
              <InlineCode key="sm">shadow.menu</InlineCode>,
              <InlineCode key="sm-css">--ui-menu-shadow · shadow-menu</InlineCode>,
              "Base shadow for Select and Combobox list popups (ActionMenu sets its own components.actionMenu.shadow).",
            ],
            [
              <InlineCode key="sd">shadow.dialog</InlineCode>,
              <InlineCode key="sd-css">--ui-dialog-shadow · shadow-dialog</InlineCode>,
              "Modal elevation for Dialog and AlertDialog paired with color.backdrop.",
            ],
            [
              <InlineCode key="st">shadow.tooltip</InlineCode>,
              <InlineCode key="st-css">--ui-tooltip-shadow</InlineCode>,
              "Compact floating elevation for Tooltip surfaces.",
            ],
            [
              <InlineCode key="cf">.ui-content-frame / .ui-content-divider</InlineCode>,
              <InlineCode key="cf-css">--ui-content-border · --ui-content-border-width</InlineCode>,
              "Panel frames and horizontal rules reading color.contentBorder and interaction.contentBorderWidth (1px in Neutral, thinPixel hairline in Linear).",
            ],
          ]}
        />

        <Subsection title="Card frame union: ring vs. raised">
          <p className="text-muted-foreground">
            <InlineCode>components.card.frame</InlineCode> is a required discriminated union.
            Neutral selects <InlineCode>mode: &quot;ring&quot;</InlineCode> (explicitly clearing{" "}
            <InlineCode>outline</InlineCode> and painting a 1px ring shadow from{" "}
            <InlineCode>color.border</InlineCode>), while Linear selects{" "}
            <InlineCode>mode: &quot;raised&quot;</InlineCode> (an inset hairline outline using{" "}
            <InlineCode>defs.thinPixel</InlineCode> — 1px at 1x, 0.5px at 2dppx — plus{" "}
            <InlineCode>defs.shadowLow</InlineCode>). Because both branches emit every affected
            property explicitly, switching or nesting profiles never leaks legacy ring styles.
          </p>

          <CardFrameComparisonDemo />

          <CodeSnippet
            title="ShadowLayer[] & components.card.frame in Profile JSON"
            code={`// Neutral base (neutral.json)
"shadow": {
  "control": {
    "light": [{ "x": "0", "y": "1px", "blur": "2px", "color": "#0000000d" }],
    "dark":  [{ "x": "0", "y": "1px", "blur": "2px", "color": "#00000040" }]
  },
  "menu": "{shadow.popup}"
},
"components": {
  "card": {
    "frame": {
      "mode": "ring",
      "background": "{color.card}",
      "foreground": "{color.cardForeground}",
      "radius": "{radius.panel}",
      "ringWidth": "1px",
      "ringColor": "{color.border}",
      "shadow": "none"
    }
  }
}

// Linear (linear.json)
"components": {
  "card": {
    "frame": {
      "mode": "raised",
      "background": "{defs.raisedBackground}",
      "foreground": "{defs.raisedForeground}",
      "radius": "10px",
      "strokeWidth": "{defs.thinPixel}",
      "strokeColor": "{defs.raisedBorder}",
      "shadow": "{defs.shadowLow}"
    }
  }
}`}
          />
        </Subsection>
      </Section>

      <Section
        id="action-menus-and-portals"
        title="ActionMenu & scoped portals"
        description="Four overlay surfaces share overlayVariants(), while components.actionMenu stays strictly scoped to .ui-action-menu so Select and Combobox list popups keep base list geometry."
      >
        <p className="text-muted-foreground">
          <InlineCode>overlayVariants(&#123; surface &#125;)</InlineCode> maps four overlay roles
          onto dedicated classes. Crucially, the Translator scopes every{" "}
          <InlineCode>components.actionMenu</InlineCode> override to{" "}
          <InlineCode>.ui-action-menu</InlineCode> (<InlineCode>DropdownMenu</InlineCode>,{" "}
          <InlineCode>ContextMenu</InlineCode>, <InlineCode>Menubar</InlineCode>). List pickers (
          <InlineCode>SelectContent</InlineCode>, <InlineCode>ComboboxContent</InlineCode>) render
          plain <InlineCode>.ui-menu</InlineCode>, so tuning menu row height, padding, or motion in
          a profile never distorts option lists.
        </p>

        <ReferenceTable
          headers={["Surface", "Classes & consumers", "JSON paths & isolation"]}
          rows={overlaySurfaceMeta.map((row) => [
            <InlineCode key={row.id}>surface=&quot;{row.id}&quot;</InlineCode>,
            <div key={`${row.id}-c`} className="grid gap-0.5">
              <InlineCode>{row.classes}</InlineCode>
              <span className="text-xs text-muted-foreground">{row.consumers}</span>
            </div>,
            <div key={`${row.id}-j`} className="grid gap-1">
              <span>{row.notes}</span>
              <span className="font-mono text-[11px]">{row.jsonPaths}</span>
            </div>,
          ])}
        />

        <Subsection title="The four ActionMenu discriminated unions">
          <p className="text-muted-foreground">
            Every structural variation inside an action menu is modeled as a required discriminated
            union in <InlineCode>components.actionMenu</InlineCode>, with zero optional override
            flags:
          </p>

          <ReferenceTable
            headers={["Union field", "Neutral branch", "Linear branch"]}
            rows={[
              [
                <InlineCode key="m">actionMenu.motion</InlineCode>,
                <>
                  <InlineCode>mode: &quot;animate&quot;</InlineCode> — CSS keyframe enter/exit paced
                  by <InlineCode>duration</InlineCode> (<InlineCode>100ms</InlineCode>).
                </>,
                <>
                  <InlineCode>mode: &quot;scaleFade&quot;</InlineCode> — dual-curve{" "}
                  <InlineCode>@starting-style</InlineCode> scale (220ms) + opacity (54ms) from{" "}
                  <InlineCode>endpointScale: 0.98</InlineCode>, exiting in 120ms.
                </>,
              ],
              [
                <InlineCode key="s">actionMenu.submenu</InlineCode>,
                <>
                  <InlineCode>alignment: &quot;default&quot;</InlineCode> — aligns submenu popup top
                  to the trigger edge with <InlineCode>overlap: &quot;0px&quot;</InlineCode>.
                </>,
                <>
                  <InlineCode>alignment: &quot;firstRow&quot;</InlineCode> — offsets submenu upward
                  by <InlineCode>gutter + strokeWidth</InlineCode> so the first row aligns with the
                  parent item, with <InlineCode>overlap: &quot;2px&quot;</InlineCode> and{" "}
                  <InlineCode>defs.shadowHigh</InlineCode>.
                </>,
              ],
              [
                <InlineCode key="l">actionMenu.label</InlineCode>,
                <>
                  <InlineCode>layout: &quot;standard&quot;</InlineCode> — keeps uniform outer menu
                  padding above the first group label.
                </>,
                <>
                  <InlineCode>layout: &quot;flushFirst&quot;</InlineCode> — collapses menu{" "}
                  <InlineCode>padding-top</InlineCode> to <InlineCode>0</InlineCode> when a label is
                  the first child, giving a crisp 30px header band.
                </>,
              ],
              [
                <InlineCode key="d">actionMenu.divider</InlineCode>,
                <>
                  <InlineCode>layout: &quot;line&quot;</InlineCode> — full-bleed 1px bar filled with{" "}
                  <InlineCode>color.border</InlineCode> and <InlineCode>4px -4px</InlineCode>{" "}
                  margin.
                </>,
                <>
                  <InlineCode>layout: &quot;centered&quot;</InlineCode> — transparent 12px spacer
                  that paints a centered hairline <InlineCode>::after</InlineCode> border at{" "}
                  <InlineCode>inset: &quot;6px&quot;</InlineCode> using{" "}
                  <InlineCode>defs.menuDivider</InlineCode>.
                </>,
              ],
            ]}
          />
        </Subsection>

        <ScopedOverlaysPlayground />

        <Callout title="How scoped portals inherit <DesignSystem>">
          <p>
            When <InlineCode>&lt;DesignSystem profile=&#123;...&#125; root&gt;</InlineCode> is
            mounted at the application root, rules target <InlineCode>:root</InlineCode> so every
            document-body portal inherits automatically. In scoped mode (omitting{" "}
            <InlineCode>root</InlineCode>), <InlineCode>&lt;DesignSystem&gt;</InlineCode> renders a{" "}
            <InlineCode>&lt;div data-design-system=&#123;scope&#125;&gt;</InlineCode> wrapper plus
            an internal portal host exposed via{" "}
            <InlineCode>useDesignSystemPortalContainer()</InlineCode>.{" "}
            <InlineCode>DropdownMenuContent</InlineCode> and <InlineCode>SelectContent</InlineCode>{" "}
            pass <InlineCode>container=&#123;portalContainer ?? undefined&#125;</InlineCode> to Base
            UI <InlineCode>Portal</InlineCode> so popups stay inside the{" "}
            <InlineCode>@scope</InlineCode> boundary and inherit the scoped profile cleanly.
          </p>
        </Callout>
      </Section>

      <Section
        id="rows-and-sidebars"
        title="Rows, lists & sidebars"
        description="Shared row hooks coordinate touch-safe compact hit targets, hover timing from Profile JSON, and desktop sidebar inset chrome."
      >
        <p className="text-muted-foreground">
          Interactive list rows across <InlineCode>Item</InlineCode>,{" "}
          <InlineCode>TableRow</InlineCode>, <InlineCode>Accordion</InlineCode>, and{" "}
          <InlineCode>Trace</InlineCode> share two composable hooks:
          <InlineCode>.ui-compact-row</InlineCode> for touch-safe density and{" "}
          <InlineCode>.ui-interactive-row</InlineCode> for hover/active feedback driven by{" "}
          <InlineCode>color.rowHover</InlineCode> and{" "}
          <InlineCode>motion.rowHoverDuration</InlineCode> (<InlineCode>150ms</InlineCode> in
          Neutral, instant <InlineCode>0ms</InlineCode> in Linear).
        </p>

        <InteractiveRowsDemo />

        <Subsection title="Row & sidebar contract">
          <ReferenceTable
            headers={["Surface / utility", "Profile JSON & CSS tokens", "Behavior"]}
            rows={[
              [
                <InlineCode key="cr">.ui-compact-row</InlineCode>,
                <InlineCode key="cr-t">
                  control.heights.default / --ui-menu-row, spacing.inline
                </InlineCode>,
                "Shared by Item size='compact', compact Label rows, Trace steps, and compact Accordion triggers. Enforces min-height: max(var(--ui-menu-row), 36px) under @media (pointer: coarse) and clears checkbox/switch hit slop on <label> rows.",
              ],
              [
                <InlineCode key="ir">.ui-interactive-row</InlineCode>,
                <InlineCode key="ir-t">
                  color.rowHover (--ui-row-hover), motion.rowHoverDuration
                </InlineCode>,
                "Applied by <Item interactive>, Item links/buttons, and TableRow. Paints hover only under @media (hover: hover) plus :active press without stealing focus from nested controls.",
              ],
              [
                <InlineCode key="ip">@utility ui-inset-panel</InlineCode>,
                <InlineCode key="ip-t">
                  --ui-sidebar-inset, --ui-sidebar-border, --ui-sidebar-radius, --ui-sidebar-shadow
                </InlineCode>,
                "Desktop inset frame used by SidebarInset, framing the main canvas with color.contentBorder.",
              ],
              [
                "Sidebar navigation",
                <InlineCode key="sb-t">
                  --ui-sidebar-row, --ui-sidebar-gap, --ui-sidebar-hover, --sidebar-accent
                </InlineCode>,
                "Separates hovered navigation entries (--ui-sidebar-hover) from the active page plate (--sidebar-accent) and focus ring (--sidebar-ring).",
              ],
            ]}
          />
        </Subsection>
      </Section>

      <Section
        id="conversation-surfaces"
        title="Conversation surfaces"
        description="Message grouping, incoming/outgoing bubbles, and coordinated composers share logical corner joining and action-token scoping."
      >
        <p className="text-muted-foreground">
          <InlineCode>.ui-message-group</InlineCode> inspects adjacent{" "}
          <InlineCode>.ui-bubble</InlineCode> and{" "}
          <InlineCode>[data-slot=&quot;attachment&quot;]</InlineCode> siblings and tightens their
          inner logical corner radii (<InlineCode>border-start-*</InlineCode> /{" "}
          <InlineCode>border-end-*</InlineCode>) on the sender&apos;s side automatically in both LTR
          and RTL. <InlineCode>Bubble</InlineCode> exposes <InlineCode>incoming</InlineCode> and{" "}
          <InlineCode>outgoing</InlineCode> semantic variants alongside neutral/muted/tinted
          surfaces.
        </p>

        <ConversationSurfaceDemo />

        <Callout title="Composer submit coordination & future Profile JSON migration">
          <p>
            Inside <InlineCode>.ui-composer</InlineCode>, any submit button (
            <InlineCode>.ui-button[type=&quot;submit&quot;]</InlineCode>) rebinds{" "}
            <InlineCode>--ui-action</InlineCode> to <InlineCode>--primary</InlineCode> so send
            actions stand out even when general buttons use a neutral action fill.
          </p>
          <p>
            As additional component families migrate into the total Profile JSON schema alongside{" "}
            <InlineCode>button</InlineCode>, <InlineCode>field</InlineCode>,{" "}
            <InlineCode>picker</InlineCode>, <InlineCode>card</InlineCode>, and{" "}
            <InlineCode>actionMenu</InlineCode>, conversation layouts generalize cleanly into the
            same discriminated-union pattern — for example, modeling incoming assistant messages as
            an explicit <InlineCode>&quot;bubble&quot; | &quot;prose&quot;</InlineCode> union with
            zero hidden CSS fallbacks.
          </p>
        </Callout>

        <CodeSnippet
          title="Discriminated-union pattern for conversation layouts"
          code={`// Planned Profile JSON contract (matches card.frame & actionMenu.* pattern)
"conversation": {
  "incoming": {
    "layout": "bubble", // or "prose" (full-width document flow with zero bubble fill)
    "surface": "{color.muted}",
    "foreground": "{color.foreground}",
    "radius": "{radius.panel}"
  },
  "outgoing": {
    "surface": "{color.primary}",
    "foreground": "{color.primaryForeground}",
    "maxWidth": "80%"
  }
}`}
        />
      </Section>
    </>
  )
}
