import { useState } from "react"
import {
  Archive,
  CircleDashed,
  Copy,
  FolderKanban,
  MoreHorizontal,
  Shapes,
  UserRound,
  Workflow,
} from "@amenus/ui/lib/icons"
import { Avatar, AvatarFallback } from "@amenus/ui/components/avatar"
import { Button } from "@amenus/ui/components/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuEmpty,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuList,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSearch,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@amenus/ui/components/dropdown-menu"

const projects = [
  "Website redesign",
  "Brand identity",
  "Patient app MVP",
  "Packaging system",
  "Booking site",
  "Reading app concept",
  "E-commerce relaunch",
  "Investor deck & site",
]

const statuses = ["Backlog", "Todo", "In progress", "In review", "Done", "Canceled"]

const agents = ["Build agent", "Review agent"]

const members = [
  { name: "Alex Kim", initials: "AK" },
  { name: "Priya Shah", initials: "PS" },
  { name: "Sam Ortiz", initials: "SO" },
  { name: "Mobile team", initials: "MT" },
  { name: "Robin Chen", initials: "RC" },
]

const labels = ["Bug", "Feature", "Improvement", "Design", "Performance"]

/** Single select: a searchable menu with one radio group. */
function ProjectPicker() {
  const [project, setProject] = useState(projects[0]!)
  return (
    <DropdownMenu searchable>
      <DropdownMenuTrigger render={<Button variant="outline" />}>
        <FolderKanban />
        {project}
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-64">
        <DropdownMenuSearch placeholder="Find project…" aria-label="Find project" />
        <DropdownMenuList>
          <DropdownMenuRadioGroup value={project} onValueChange={setProject}>
            {projects.map((name) => (
              <DropdownMenuRadioItem key={name} value={name} closeOnClick>
                <FolderKanban />
                {name}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
          <DropdownMenuEmpty>No projects found</DropdownMenuEmpty>
        </DropdownMenuList>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** Nested: an action menu whose submenus are searchable single and multi select lists. */
function IssueActions() {
  const [status, setStatus] = useState("Todo")
  const [assignee, setAssignee] = useState("Alex Kim")
  const [picked, setPicked] = useState<string[]>(["Bug"])
  const toggle = (label: string, checked: boolean) =>
    setPicked((current) =>
      checked ? [...current, label] : current.filter((value) => value !== label),
    )
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="outline" iconOnly aria-label="Issue actions" title="Actions" />}
      >
        <MoreHorizontal />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56">
        <DropdownMenuSub searchable>
          <DropdownMenuSubTrigger>
            <CircleDashed />
            Status
            <DropdownMenuShortcut>S</DropdownMenuShortcut>
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="w-56">
            <DropdownMenuSearch icon={null} placeholder="Change status…" aria-label="Status" />
            <DropdownMenuList>
              <DropdownMenuRadioGroup value={status} onValueChange={setStatus}>
                {statuses.map((name, index) => (
                  <DropdownMenuRadioItem key={name} value={name}>
                    <CircleDashed />
                    {name}
                    <DropdownMenuShortcut>{index + 1}</DropdownMenuShortcut>
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
              <DropdownMenuEmpty>No matching status</DropdownMenuEmpty>
            </DropdownMenuList>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSub searchable>
          <DropdownMenuSubTrigger>
            <UserRound />
            Assignee
            <DropdownMenuShortcut>A</DropdownMenuShortcut>
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="w-64">
            <DropdownMenuSearch icon={null} placeholder="Assign to…" aria-label="Assign to" />
            <DropdownMenuList>
              <DropdownMenuRadioGroup value={assignee} onValueChange={setAssignee}>
                <DropdownMenuGroup>
                  <DropdownMenuRadioItem value="" label="No assignee">
                    <UserRound />
                    No assignee
                    <DropdownMenuShortcut>0</DropdownMenuShortcut>
                  </DropdownMenuRadioItem>
                </DropdownMenuGroup>
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Agents</DropdownMenuLabel>
                  {agents.map((name) => (
                    <DropdownMenuRadioItem key={name} value={name} label={name}>
                      <Workflow />
                      {name}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuGroup>
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Team members</DropdownMenuLabel>
                  {members.map(({ name, initials }, index) => (
                    <DropdownMenuRadioItem key={name} value={name} label={name}>
                      <Avatar size="sm">
                        <AvatarFallback colorIndex={index}>{initials}</AvatarFallback>
                      </Avatar>
                      {name}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuGroup>
              </DropdownMenuRadioGroup>
              <DropdownMenuEmpty>No one found</DropdownMenuEmpty>
            </DropdownMenuList>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSub searchable>
          <DropdownMenuSubTrigger>
            <Shapes />
            Labels
            <DropdownMenuShortcut>L</DropdownMenuShortcut>
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="w-56">
            <DropdownMenuSearch placeholder="Add labels…" aria-label="Labels" />
            <DropdownMenuList>
              {labels.map((label) => (
                <DropdownMenuCheckboxItem
                  key={label}
                  checked={picked.includes(label)}
                  onCheckedChange={(checked) => toggle(label, checked)}
                  closeOnClick={false}
                >
                  {label}
                </DropdownMenuCheckboxItem>
              ))}
              <DropdownMenuEmpty>No matching labels</DropdownMenuEmpty>
            </DropdownMenuList>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <Copy />
          Copy link
        </DropdownMenuItem>
        <DropdownMenuItem>
          <Archive />
          Archive
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default function SearchableMenu() {
  return (
    <div className="flex flex-wrap items-center gap-(--ui-space-inline)">
      <ProjectPicker />
      <IssueActions />
    </div>
  )
}
