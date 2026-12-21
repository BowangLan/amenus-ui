import { Fragment, type ComponentProps } from "react"
import { Link, Mail, MoreHorizontal, UserPlus } from "@amenus/ui/lib/icons"
import { Avatar, AvatarFallback, AvatarImage } from "@amenus/ui/components/avatar"
import { Badge } from "@amenus/ui/components/badge"
import { Button } from "@amenus/ui/components/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardMeta,
  CardTitle,
} from "@amenus/ui/components/card"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@amenus/ui/components/input-group"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@amenus/ui/components/select"
import { StatusBadge } from "@amenus/ui/components/status-badge"

const roles = ["Admin", "Member", "Viewer"]

const members = [
  { id: "yasir", name: "Yasir Noori", email: "yasir@northwind.io", role: "Owner" },
  { id: "amy", name: "Amy Chen", email: "amy@northwind.io", role: "Admin" },
  { id: "leo", name: "Leo Park", email: "leo@northwind.io", role: "Member" },
  { id: "ana", name: "Ana Souza", email: "ana@northwind.io", role: "Viewer" },
  {
    id: "kai",
    name: "kai@contractors.dev",
    email: "Invited 2 days ago",
    role: "Member",
    pending: true,
  },
]

function RoleSelect({
  label,
  defaultValue,
  size,
}: {
  label: string
  defaultValue: string
  size?: ComponentProps<typeof SelectTrigger>["size"]
}) {
  return (
    <Select defaultValue={defaultValue}>
      <SelectTrigger size={size} aria-label={label}>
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
  )
}

export default function TeamMembers() {
  return (
    <Card className="mx-auto w-full max-w-xl">
      <CardHeader>
        <CardTitle>Team members</CardTitle>
        <CardDescription>Invite colleagues and choose what they can change.</CardDescription>
        <CardAction>
          <Badge variant="secondary">5 of 10 seats</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <form
          className="flex flex-wrap gap-(--ui-space-inline)"
          onSubmit={(event) => event.preventDefault()}
        >
          <InputGroup className="min-w-0 flex-1">
            <InputGroupAddon>
              <Mail />
            </InputGroupAddon>
            <InputGroupInput
              type="email"
              aria-label="Email address"
              placeholder="name@company.com"
            />
          </InputGroup>
          <RoleSelect label="Role for the invite" defaultValue="Member" />
          <Button type="submit">
            <UserPlus />
            Invite
          </Button>
        </form>
      </CardContent>
      <CardContent>
        <ItemGroup>
          {members.map((member, index) => (
            <Fragment key={member.id}>
              {index > 0 && <ItemSeparator />}
              <Item size="sm">
                <ItemMedia>
                  <Avatar size="lg">
                    {!member.pending && (
                      <AvatarImage src={"https://avatar.vercel.sh/" + member.id} alt="" />
                    )}
                    <AvatarFallback colorIndex={index}>
                      {member.name.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>{member.name}</ItemTitle>
                  <ItemDescription>{member.email}</ItemDescription>
                </ItemContent>
                <ItemActions>
                  {member.pending && <StatusBadge tone="warning">Pending</StatusBadge>}
                  {member.role === "Owner" ? (
                    <Badge variant="outline">Owner</Badge>
                  ) : (
                    <RoleSelect
                      size="sm"
                      label={"Role for " + member.name}
                      defaultValue={member.role}
                    />
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    iconOnly
                    aria-label={"Options for " + member.name}
                    title="Options"
                  >
                    <MoreHorizontal />
                  </Button>
                </ItemActions>
              </Item>
            </Fragment>
          ))}
        </ItemGroup>
      </CardContent>
      <CardFooter>
        <CardMeta>Anyone with the link joins as a Viewer.</CardMeta>
        <div aria-hidden className="flex-1" />
        <Button variant="outline" size="sm">
          <Link />
          Copy invite link
        </Button>
      </CardFooter>
    </Card>
  )
}
