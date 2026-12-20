import { Fragment, useState } from "react"
import {
  Archive,
  AtSign,
  Building2,
  Clock,
  FileText,
  Inbox,
  ListFilter,
  Loader,
  LockOpen,
  MessageSquare,
  NotificationSquare,
  Rocket,
  TriangleAlert,
  Workflow,
} from "@amenus/ui/lib/icons"
import { Avatar, AvatarFallback, AvatarImage } from "@amenus/ui/components/avatar"
import { Button } from "@amenus/ui/components/button"
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@amenus/ui/components/card"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@amenus/ui/components/dropdown-menu"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@amenus/ui/components/empty"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemIndicator,
  ItemMedia,
  ItemMention,
  ItemQuote,
  ItemSeparator,
  ItemTitle,
} from "@amenus/ui/components/item"

const statuses = [
  { value: "all", label: "Unread & read", icon: Inbox },
  { value: "unread", label: "Unread", icon: NotificationSquare },
  { value: "archived", label: "Archived", icon: Archive },
  { value: "workspace", label: "All workspace updates", icon: Clock },
] as const

const types = [
  { value: "access", label: "Access", icon: LockOpen },
  { value: "discussion", label: "Discussions", icon: MessageSquare },
  { value: "mention", label: "Mentions", icon: AtSign },
  { value: "automation", label: "Automations & runs", icon: Workflow },
  { value: "update", label: "Updates", icon: Loader },
  { value: "workspace", label: "Workspace", icon: Building2 },
] as const

type Status = (typeof statuses)[number]["value"]
type Type = (typeof types)[number]["value"]

type Notification = {
  id: string
  type: Type
  /** Bold lead of the title, usually the person who acted. */
  actor?: string
  action: string
  /** Muted line under the title, such as the teamspace. */
  detail?: string
  /** The page the notification points to, shown as a quote. */
  page?: string
  mention?: string
  message?: string
  time: string
  person?: string
  icon?: typeof Rocket
  unread?: boolean
  archived?: boolean
  /** Workspace activity that isn't addressed to you; only listed under All workspace updates. */
  broadcast?: boolean
  reply?: boolean
  invite?: boolean
}

const notifications: Notification[] = [
  {
    id: "mention",
    type: "mention",
    person: "amy",
    actor: "Amy Chen",
    action: "commented on a page",
    detail: "Marketing",
    page: "Q1 roadmap",
    mention: "Jordan",
    message: "Can you check the pricing section before Friday?",
    time: "5m",
    unread: true,
    reply: true,
  },
  {
    id: "invite",
    type: "access",
    person: "leo",
    actor: "Leo Park",
    action: "invited you to a teamspace",
    page: "Design system",
    message: "Join as an editor to see 24 pages.",
    time: "1h",
    unread: true,
    invite: true,
  },
  {
    id: "deploy",
    type: "automation",
    icon: Rocket,
    actor: "Production deploy",
    action: "succeeded",
    detail: "main · 2c4f9a1 · 3 minutes 12 seconds",
    time: "2h",
  },
  {
    id: "reply",
    type: "discussion",
    person: "ana",
    actor: "Ana Souza",
    action: "replied to your comment",
    detail: "Marketing",
    page: "Launch headline",
    message: "Agreed, let's keep the shorter headline.",
    time: "Yesterday",
    reply: true,
  },
  {
    id: "usage",
    type: "workspace",
    icon: TriangleAlert,
    action: "You've used 90% of your API requests",
    detail: "Upgrade or wait until the plan resets on January 1.",
    time: "2d",
  },
  {
    id: "joined",
    type: "workspace",
    person: "maya",
    actor: "Maya Lee",
    action: "joined the workspace",
    detail: "Invited by Leo Park as a member",
    time: "3d",
    broadcast: true,
  },
  {
    id: "edited",
    type: "update",
    person: "leo",
    actor: "Leo Park",
    action: "edited a page",
    detail: "Marketing",
    page: "Launch checklist",
    message: "Added 4 tasks under Marketing.",
    time: "1w",
    archived: true,
  },
]

function matchesStatus(item: Notification, status: Status) {
  switch (status) {
    case "all":
      return !item.archived && !item.broadcast
    case "unread":
      return item.unread && !item.archived && !item.broadcast
    case "archived":
      return item.archived
    case "workspace":
      return !item.archived
  }
}

function NotificationList({ items }: { items: Notification[] }) {
  return (
    <ItemGroup>
      {items.map((item, index) => {
        const { id, person, icon: Icon, actor, action, detail, page, mention, message } = item
        return (
          <Fragment key={id}>
            {index > 0 && <ItemSeparator />}
            <Item size="sm">
              <ItemMedia variant={Icon ? "icon" : "default"}>
                {item.unread && <ItemIndicator />}
                {Icon ? (
                  <Icon />
                ) : (
                  <Avatar size="sm">
                    <AvatarImage src={"https://avatar.vercel.sh/" + person} alt="" />
                    <AvatarFallback>{person?.slice(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                )}
              </ItemMedia>
              <ItemContent>
                <div className="flex flex-col">
                  <div className="flex items-start justify-between gap-(--ui-space-inline)">
                    <ItemTitle className="min-w-0">
                      <span>
                        {actor && <strong>{actor}</strong>} {action}
                      </span>
                    </ItemTitle>
                    <ItemDescription className="shrink-0">{item.time}</ItemDescription>
                  </div>
                  {detail && <ItemDescription>{detail}</ItemDescription>}
                </div>
                {page && (
                  <ItemQuote>
                    <FileText />
                    {page}
                  </ItemQuote>
                )}
                {message && (
                  <p>
                    {mention && <ItemMention>@{mention}</ItemMention>} {message}
                  </p>
                )}
                {(item.reply || item.invite) && (
                  <div className="flex gap-(--ui-space-inline)">
                    {item.invite ? (
                      <>
                        <Button size="sm">Accept</Button>
                        <Button size="sm" variant="outline">
                          Decline
                        </Button>
                      </>
                    ) : (
                      <Button size="sm" variant="outline">
                        Reply
                      </Button>
                    )}
                  </div>
                )}
              </ItemContent>
            </Item>
          </Fragment>
        )
      })}
    </ItemGroup>
  )
}

export default function Notifications() {
  const [status, setStatus] = useState<Status>("all")
  const [shown, setShown] = useState<Type[]>(types.map((type) => type.value))

  const items = notifications.filter(
    (item) => matchesStatus(item, status) && shown.includes(item.type),
  )

  function toggleType(type: Type, checked: boolean) {
    setShown((current) =>
      checked ? [...current, type] : current.filter((value) => value !== type),
    )
  }

  return (
    <Card className="mx-auto w-full max-w-lg">
      <CardHeader>
        <CardTitle>Notifications</CardTitle>
        <CardAction>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button variant="ghost" iconOnly aria-label="Filter notifications" title="Filter" />
              }
            >
              <ListFilter />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
              <DropdownMenuGroup>
                <DropdownMenuLabel>Status</DropdownMenuLabel>
                <DropdownMenuRadioGroup
                  value={status}
                  onValueChange={(value) => setStatus(value as Status)}
                >
                  {statuses.map(({ value, label, icon: Icon }) => (
                    <DropdownMenuRadioItem key={value} value={value}>
                      <Icon />
                      {label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuLabel>Type</DropdownMenuLabel>
                {types.map(({ value, label, icon: Icon }) => (
                  <DropdownMenuCheckboxItem
                    key={value}
                    checked={shown.includes(value)}
                    onCheckedChange={(checked) => toggleType(value, checked)}
                  >
                    <Icon />
                    {label}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </CardAction>
      </CardHeader>
      <CardContent flush>
        {items.length > 0 ? (
          <NotificationList items={items} />
        ) : (
          <Empty compact>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                {status === "archived" ? <Archive /> : <Inbox />}
              </EmptyMedia>
              <EmptyTitle>
                {status === "archived" ? "Nothing archived" : "You're all caught up"}
              </EmptyTitle>
              <EmptyDescription>
                {status === "archived"
                  ? "Archived notifications stay here for 30 days."
                  : "No notifications match these filters."}
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
      </CardContent>
    </Card>
  )
}
