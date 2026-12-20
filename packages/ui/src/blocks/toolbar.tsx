import { useState } from "react"
import {
  Copy,
  MoreHorizontal,
  Search,
  Settings,
  Share,
  SlidersHorizontal,
} from "@amenus/ui/lib/icons"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@amenus/ui/components/breadcrumb"
import { Button } from "@amenus/ui/components/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@amenus/ui/components/dropdown-menu"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@amenus/ui/components/input-group"

export default function Toolbar() {
  const [query, setQuery] = useState("")
  return (
    <header className="flex w-full flex-wrap items-center gap-(--ui-space-inline)">
      <Breadcrumb className="min-w-0">
        <BreadcrumbList className="flex-nowrap">
          <BreadcrumbItem>
            <BreadcrumbLink href="#">Workspace</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="#">Projects</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem className="min-w-0">
            <BreadcrumbPage className="truncate">Roadmap</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div aria-hidden className="flex-1" />
      <InputGroup className="w-full sm:w-56">
        <InputGroupInput
          type="search"
          aria-label="Search"
          placeholder="Search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <InputGroupAddon>
          <Search />
        </InputGroupAddon>
      </InputGroup>
      <Button variant="outline">
        <SlidersHorizontal />
        Filter
      </Button>
      <Button variant="ghost" iconOnly aria-label="Filter" title="Filter">
        <SlidersHorizontal />
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" iconOnly aria-label="More actions" title="More" />}
        >
          <MoreHorizontal />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem>
            <Share />
            Share
          </DropdownMenuItem>
          <DropdownMenuItem>
            <Copy />
            Copy link
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem>
            <Settings />
            Settings
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  )
}
