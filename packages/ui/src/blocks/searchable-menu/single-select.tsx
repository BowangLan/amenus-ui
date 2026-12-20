import { useState } from "react"
import { FolderKanban } from "@amenus/ui/lib/icons"
import { Button } from "@amenus/ui/components/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuEmpty,
  DropdownMenuList,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSearch,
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

/** Single select: a searchable menu with one radio group. */
export default function ProjectPicker() {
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
