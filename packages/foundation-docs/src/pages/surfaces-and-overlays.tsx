import { useState } from "react"
import { Badge } from "@amenus/ui/components/badge"
import { Bubble, BubbleContent, BubbleGroup } from "@amenus/ui/components/bubble"
import { Button } from "@amenus/ui/components/button"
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
import { overlaySurfaceMeta } from "@amenus/ui/lib/foundation-meta"
import {
  ArrowUp,
  ChevronDown,
  Copy,
  MoreHorizontal,
  Share,
  SlidersHorizontal,
} from "@amenus/ui/lib/icons"
import {
  Callout,
  CodeSnippet,
  Example,
  InlineCode,
  ReferenceTable,
  Section,
  Subsection,
} from "../parts"

function OverlaysPlayground() {
  const [compactMode, setCompactMode] = useState(true)
  const [showTimestamps, setShowTimestamps] = useState(false)
  const [lastAction, setLastAction] = useState("Open any overlay to inspect surface tokens")

  return (
    <Example
      title="Overlay surfaces (menu, popover, dialog)"
      caption="DropdownMenu uses surface='menu' + actionMenuItemVariants, Popover uses surface='popover', and Dialog uses surface='dialog'."
      code={`<DropdownMenu>
  <DropdownMenuTrigger render={<Button variant="outline" />}>
    Actions <ChevronDown />
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuLabel>View</DropdownMenuLabel>
    <DropdownMenuCheckboxItem checked={compact} onCheckedChange={setCompact}>
      Compact density
    </DropdownMenuCheckboxItem>
    <DropdownMenuSeparator />
    <DropdownMenuItem variant="destructive">Archive item</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>`}
    >
      <div className="flex flex-wrap items-center justify-center gap-(--ui-space-inline)">
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="outline" />}>
            Action menu
            <ChevronDown />
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuGroup>
              <DropdownMenuLabel>Preferences</DropdownMenuLabel>
              <DropdownMenuCheckboxItem
                checked={compactMode}
                onCheckedChange={(v) => {
                  setCompactMode(Boolean(v))
                  setLastAction(`Compact rows: ${v ? "on" : "off"}`)
                }}
              >
                Compact rows
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={showTimestamps}
                onCheckedChange={(v) => {
                  setShowTimestamps(Boolean(v))
                  setLastAction(`Timestamps: ${v ? "shown" : "hidden"}`)
                }}
              >
                Show timestamps
              </DropdownMenuCheckboxItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => setLastAction("Copied link")}>
              <Copy />
              Copy link
              <DropdownMenuShortcut>⌘C</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <Share />
                Export as
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                <DropdownMenuItem onClick={() => setLastAction("Exported JSON")}>
                  JSON tokens
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLastAction("Exported CSS")}>
                  CSS variables
                </DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onClick={() => setLastAction("Triggered destructive menu action")}
            >
              Archive workspace
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Popover>
          <PopoverTrigger render={<Button variant="outline" />}>
            <SlidersHorizontal />
            Popover panel
          </PopoverTrigger>
          <PopoverContent>
            <PopoverHeader>
              <PopoverTitle>Popover surface</PopoverTitle>
              <PopoverDescription>
                Uses{" "}
                <InlineCode>overlayVariants(&#123; surface: &quot;popover&quot; &#125;)</InlineCode>{" "}
                with <InlineCode>--popup-shadow</InlineCode> and{" "}
                <InlineCode>--ui-space-row</InlineCode> padding.
              </PopoverDescription>
            </PopoverHeader>
          </PopoverContent>
        </Popover>

        <Dialog>
          <DialogTrigger render={<Button variant="solid" />}>Open dialog</DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Dialog surface</DialogTitle>
              <DialogDescription>
                Centered modal powered by <InlineCode>--ui-dialog-width</InlineCode> (384px),{" "}
                <InlineCode>--ui-dialog-gutter</InlineCode>,{" "}
                <InlineCode>--ui-dialog-radius</InlineCode>, and{" "}
                <InlineCode>--ui-backdrop</InlineCode>.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose render={<Button variant="outline" />}>Close</DialogClose>
              <DialogClose
                render={<Button variant="solid" />}
                onClick={() => setLastAction("Confirmed dialog")}
              >
                Confirm
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      <output className="text-xs text-muted-foreground">{lastAction}</output>
    </Example>
  )
}

function InteractiveRowsDemo() {
  const [done, setDone] = useState<Record<string, boolean>>({
    tokens: true,
    recipes: false,
    audit: false,
  })

  const tasks = [
    {
      id: "tokens",
      title: "Audit Layer 1 neutral fallbacks",
      detail: "Verify light-dark() contrast pairs",
    },
    {
      id: "recipes",
      title: "Check coarse-pointer hit targets",
      detail: "Compact rows enforce 36px floor on touch",
    },
    {
      id: "audit",
      title: "Inspect row hover highlight",
      detail: "Uses --ui-row-hover without stealing focus",
    },
  ] as const

  return (
    <Example
      title="Interactive rows & compact touch targets"
      caption="<Item interactive size='compact'> adds hover feedback for rows containing their own controls while preserving checkbox keyboard navigation."
      align="stretch"
      code={`<ItemGroup className="ui-content-frame rounded-lg p-(--ui-space-tight)">
  <Item interactive size="compact" render={<label />}>
    <Checkbox checked={checked} onCheckedChange={setChecked} />
    <ItemContent>
      <ItemTitle>Audit Layer 1 neutral fallbacks</ItemTitle>
    </ItemContent>
    <ItemActions reveal>
      <Button size="xs" variant="ghost" iconOnly aria-label="More">
        <MoreHorizontal />
      </Button>
    </ItemActions>
  </Item>
</ItemGroup>`}
    >
      <ItemGroup className="ui-content-frame rounded-lg p-(--ui-space-tight)">
        {tasks.map((task) => (
          <Item key={task.id} interactive size="compact" render={<label />}>
            <Checkbox
              checked={Boolean(done[task.id])}
              onCheckedChange={(checked) =>
                setDone((prev) => ({ ...prev, [task.id]: Boolean(checked) }))
              }
            />
            <ItemContent>
              <ItemTitle>{task.title}</ItemTitle>
              <ItemDescription>{task.detail}</ItemDescription>
            </ItemContent>
            <ItemActions reveal>
              <Badge variant="soft" intent={done[task.id] ? "success" : "neutral"}>
                {done[task.id] ? "Done" : "Open"}
              </Badge>
              <Button size="xs" variant="ghost" iconOnly aria-label={`Options for ${task.title}`}>
                <MoreHorizontal />
              </Button>
            </ItemActions>
          </Item>
        ))}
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
      text: "Consecutive bubbles from the same sender join automatically.",
    },
    {
      id: 2,
      side: "start" as const,
      text: "Notice the tighter inner corner between these two bubbles.",
    },
    {
      id: 3,
      side: "end" as const,
      text: "And the composer below coordinates input padding with its submit action.",
    },
  ])

  return (
    <Example
      title="Conversation bubbles & composer surface"
      caption=".ui-message-group joins consecutive bubbles on the sender's side; InputGroup variant='composer' scopes submit button tokens."
      align="stretch"
      code={`<div data-align="start">
  <div className="ui-message-group grid gap-(--ui-space-detail)">
    <Bubble variant="incoming"><BubbleContent>First message</BubbleContent></Bubble>
    <Bubble variant="incoming"><BubbleContent>Joined follow-up</BubbleContent></Bubble>
  </div>
</div>

<form onSubmit={handleSubmit}>
  <InputGroup variant="composer">
    <InputGroupInput placeholder="Reply…" aria-label="Reply" />
    <Button type="submit" iconOnly aria-label="Send"><ArrowUp /></Button>
  </InputGroup>
</form>`}
    >
      <div className="grid w-full max-w-md justify-self-center gap-(--ui-space-group)">
        <BubbleGroup>
          <div data-align="start">
            <div className="ui-message-group flex flex-col gap-(--ui-space-detail)">
              {messages
                .filter((m) => m.side === "start")
                .map((m) => (
                  <Bubble key={m.id} variant="incoming">
                    <BubbleContent>{m.text}</BubbleContent>
                  </Bubble>
                ))}
            </div>
          </div>
          <div data-align="end" className="flex flex-col items-end">
            <div className="ui-message-group flex flex-col items-end gap-(--ui-space-detail)">
              {messages
                .filter((m) => m.side === "end")
                .map((m) => (
                  <Bubble key={m.id} variant="outgoing">
                    <BubbleContent>{m.text}</BubbleContent>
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
        id="elevation-and-chrome"
        title="Elevation, shadows & content chrome"
        description="Layer 1 provides semantic shadow roles and hairline content utilities rather than raw elevation numbers."
      >
        <ReferenceTable
          headers={["Token / Utility", "Tailwind alias", "Purpose"]}
          rows={[
            [
              <InlineCode key="cs">--control-shadow</InlineCode>,
              <InlineCode key="cs-u">shadow-control</InlineCode>,
              "Subtle 1px drop shadow on solid/soft buttons, pickers, and switch thumbs.",
            ],
            [
              <InlineCode key="ps">--popup-shadow</InlineCode>,
              <InlineCode key="ps-u">shadow-popup</InlineCode>,
              "Floating elevation shared by popovers, and the default fallback for --ui-menu-shadow, --ui-dialog-shadow, and --ui-tooltip-shadow.",
            ],
            [
              <InlineCode key="pr">--ui-popup-ring / --ui-backdrop</InlineCode>,
              <InlineCode key="pr-u">ring-(length:--ui-popup-ring)</InlineCode>,
              "1px crisp outline around popups and #0006 modal backdrop scrim.",
            ],
            [
              <InlineCode key="cf">.ui-content-frame / .ui-content-divider</InlineCode>,
              "—",
              "Panel borders and header bottom rules backed by --ui-content-border and --ui-content-border-width (tunable to 0.5px on 2dppx displays).",
            ],
            [
              <InlineCode key="ip">@utility ui-inset-panel</InlineCode>,
              <InlineCode key="ip-u">ui-inset-panel</InlineCode>,
              "Desktop inset frame used by SidebarInset, controlled by --ui-sidebar-inset, --ui-sidebar-border, --ui-sidebar-radius, and --ui-sidebar-shadow.",
            ],
          ]}
        />
      </Section>

      <Section
        id="overlay-surfaces"
        title="Overlay surfaces (overlayVariants & actionMenuItemVariants)"
        description="Four overlay recipes unify popup motion, ring, backdrop filtering, and menu row geometry across Base UI portals."
      >
        <p className="text-muted-foreground">
          <InlineCode>overlayVariants(&#123; surface &#125;)</InlineCode> applies a shared ring,
          foreground color, reduced-motion guard, and entrance/exit animation paced by{" "}
          <InlineCode>--ui-overlay-duration</InlineCode> (100ms). Action menus pair with{" "}
          <InlineCode>actionMenuItemVariants(&#123; indicator &#125;)</InlineCode> so checkbox and
          radio items reserve a consistent <InlineCode>--ui-menu-indicator</InlineCode> column at
          either <InlineCode>start</InlineCode> or <InlineCode>end</InlineCode> even when unchecked.
        </p>

        <OverlaysPlayground />

        <ReferenceTable
          headers={["Surface", "Classes & consumers", "Tokens & behavior"]}
          rows={overlaySurfaceMeta.map((row) => [
            <InlineCode key={row.id}>surface=&quot;{row.id}&quot;</InlineCode>,
            <div key={`${row.id}-c`} className="grid gap-0.5">
              <InlineCode>{row.classes}</InlineCode>
              <span className="text-xs text-muted-foreground">{row.consumers}</span>
            </div>,
            <div key={`${row.id}-t`} className="grid gap-1">
              <span>{row.notes}</span>
              <span className="font-mono text-[11px]">{row.tokens}</span>
            </div>,
          ])}
        />
      </Section>

      <Section
        id="rows-and-sidebars"
        title="Rows, lists & sidebar chrome"
        description="Shared row recipes coordinate hover highlights, compact density, and touch ergonomics across Item, Table, Accordion, Trace, and Sidebar."
      >
        <InteractiveRowsDemo />

        <Subsection title="Sidebar vs. list row tokens">
          <ReferenceTable
            headers={["Surface", "Key tokens", "Behavior"]}
            rows={[
              [
                "Compact rows (.ui-compact-row)",
                <InlineCode key="cr">--ui-menu-row, --ui-space-inline</InlineCode>,
                "Shared by Item size='compact', Label compact rows, Trace steps, and compact Accordion triggers. Enforces a 36px minimum height on coarse pointers.",
              ],
              [
                "Interactive rows (.ui-interactive-row)",
                <InlineCode key="ir">--ui-row-hover, --ui-row-hover-duration</InlineCode>,
                "Paints hover only under @media (hover: hover) and active press cleanly. Shared by Item links/buttons, <Item interactive>, and TableRow.",
              ],
              [
                "Sidebar navigation",
                <InlineCode key="sb">
                  --ui-sidebar-row, --ui-sidebar-gap, --ui-sidebar-hover, --sidebar-accent
                </InlineCode>,
                "Separates hovered navigation entries (--ui-sidebar-hover) from the currently selected page (--sidebar-accent).",
              ],
            ]}
          />
        </Subsection>
      </Section>

      <Section
        id="conversation-surfaces"
        title="Conversation & AI surfaces"
        description="Dedicated Layer 1 tokens and Layer 3 recipes coordinate message bubbles, attachment corner joining, and multi-control composers."
      >
        <ConversationSurfaceDemo />

        <Callout title="Composer submit button coordination">
          <p>
            Inside <InlineCode>.ui-composer</InlineCode>, a submit button (
            <InlineCode>.ui-button[type=&quot;submit&quot;]</InlineCode>) automatically binds{" "}
            <InlineCode>--ui-action</InlineCode> to <InlineCode>--primary</InlineCode> so send
            actions stand out even when a profile configures general buttons with a neutral action
            fill.
          </p>
        </Callout>

        <CodeSnippet
          title="Layer 1 conversation tokens in neutral.json"
          code={`--ui-chat-text: var(--ui-text);
--ui-chat-leading: 20px;
--ui-message: var(--primary);
--ui-message-fg: var(--primary-foreground);
--ui-message-hover: var(--primary-hover);
--ui-message-width: 80%;
--ui-composer-surface: var(--background);
--ui-composer-radius: var(--radius);
--ui-composer-gutter: 4px;`}
        />
      </Section>
    </>
  )
}
