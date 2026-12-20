import { Fragment } from "react"
import { Archive, CheckCheck, Rocket, TriangleAlert } from "@amenus/ui/lib/icons"
import { Avatar, AvatarFallback, AvatarImage } from "@amenus/ui/components/avatar"
import { Badge } from "@amenus/ui/components/badge"
import { Button } from "@amenus/ui/components/button"
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@amenus/ui/components/card"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@amenus/ui/components/empty"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from "@amenus/ui/components/item"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@amenus/ui/components/tabs"

type Notification = {
  id: string
  title: string
  description: string
  time: string
  person?: string
  icon?: typeof Rocket
  unread?: boolean
  mention?: boolean
  invite?: boolean
}

const notifications: Notification[] = [
  {
    id: "mention",
    person: "amy",
    title: "Amy Chen mentioned you in Q1 roadmap",
    description: "“Can you check the pricing section before Friday?”",
    time: "5m",
    unread: true,
    mention: true,
  },
  {
    id: "invite",
    person: "leo",
    title: "Leo Park invited you to Design system",
    description: "Join as an editor to see 24 pages.",
    time: "1h",
    unread: true,
    invite: true,
  },
  {
    id: "deploy",
    icon: Rocket,
    title: "Production deploy succeeded",
    description: "main · 2c4f9a1 · 3 minutes 12 seconds",
    time: "2h",
  },
  {
    id: "reply",
    person: "ana",
    title: "Ana Souza replied to your comment",
    description: "“Agreed, let's keep the shorter headline.”",
    time: "Yesterday",
    mention: true,
  },
  {
    id: "usage",
    icon: TriangleAlert,
    title: "You've used 90% of your API requests",
    description: "Upgrade or wait until the plan resets on January 1.",
    time: "2d",
  },
]

function NotificationList({ items }: { items: Notification[] }) {
  return (
    <ItemGroup>
      {items.map(({ id, person, icon: Icon, title, description, time, unread, invite }, index) => (
        <Fragment key={id}>
          {index > 0 && <ItemSeparator />}
          <Item size="sm">
            <ItemMedia variant={Icon ? "icon" : "default"}>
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
              <ItemTitle>{title}</ItemTitle>
              <ItemDescription>{description}</ItemDescription>
              {invite && (
                <div className="flex gap-(--ui-space-inline)">
                  <Button size="sm">Accept</Button>
                  <Button size="sm" variant="outline">
                    Decline
                  </Button>
                </div>
              )}
            </ItemContent>
            <ItemActions>
              {unread && <Badge>New</Badge>}
              <ItemDescription>{time}</ItemDescription>
            </ItemActions>
          </Item>
        </Fragment>
      ))}
    </ItemGroup>
  )
}

export default function Notifications() {
  const unread = notifications.filter((item) => item.unread).length
  return (
    <Card className="mx-auto w-full max-w-lg">
      <CardHeader>
        <CardTitle>Notifications</CardTitle>
        <CardAction>
          <Button variant="ghost" size="sm">
            <CheckCheck />
            Mark all as read
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="all">
          <TabsList variant="flush" bordered aria-label="Notification filters">
            <TabsTrigger value="all">
              All
              <Badge variant="secondary">{unread}</Badge>
            </TabsTrigger>
            <TabsTrigger value="mentions">Mentions</TabsTrigger>
            <TabsTrigger value="archived">Archived</TabsTrigger>
          </TabsList>
          <TabsContent value="all">
            <NotificationList items={notifications} />
          </TabsContent>
          <TabsContent value="mentions">
            <NotificationList items={notifications.filter((item) => item.mention)} />
          </TabsContent>
          <TabsContent value="archived">
            <Empty compact>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Archive />
                </EmptyMedia>
                <EmptyTitle>Nothing archived</EmptyTitle>
                <EmptyDescription>Archived notifications stay here for 30 days.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
