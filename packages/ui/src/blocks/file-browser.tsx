"use client"

import { Toggle } from "@amenus/ui/components/toggle"

import { Item, ItemActions, ItemButton, ItemGroup } from "@amenus/ui/components/item"

import { useState } from "react"
import {
  MoreHorizontal as Ellipsis,
  FileArchive,
  FileImage,
  FileSpreadsheet,
  FileText,
  Folder,
  PenTool,
  Star,
  StarOff,
} from "@amenus/ui/lib/icons"
import { CardMeta, CardToolbar, Card, CardContent } from "@amenus/ui/components/card"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@amenus/ui/components/breadcrumb"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@amenus/ui/components/dropdown-menu"
import { Button } from "@amenus/ui/components/button"
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@amenus/ui/components/resizable"
import { ScrollArea } from "@amenus/ui/components/scroll-area"
import { Empty, EmptyTitle } from "@amenus/ui/components/empty"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@amenus/ui/components/context-menu"

const folders = [
  { name: "Project", Icon: Folder },
  { name: "Starred", Icon: Star },
] as const
type FolderName = (typeof folders)[number]["name"]

const files = [
  { name: "Brief.pdf", Icon: FileText, tone: "danger" },
  { name: "Budget.csv", Icon: FileSpreadsheet, tone: "success" },
  { name: "Cover.png", Icon: FileImage, tone: "secondary" },
  { name: "Fonts.zip", Icon: FileArchive, tone: "warning" },
  { name: "Logo.svg", Icon: PenTool, tone: "primary" },
  { name: "Notes.md", Icon: FileText, tone: "neutral" },
  { name: "Research.pdf", Icon: FileText, tone: "danger" },
  { name: "Timeline.csv", Icon: FileSpreadsheet, tone: "success" },
] as const

export default function FileBrowser() {
  const [folder, setFolder] = useState<FolderName>("Project")
  const [selected, setSelected] = useState<string>(files[0].name)
  const [starred, setStarred] = useState(["Cover.png", "Notes.md"])
  const visible = folder === "Project" ? files : files.filter(({ name }) => starred.includes(name))
  const active = visible.find(({ name }) => name === selected) ?? visible[0]
  const favorite = active && starred.includes(active.name)

  function toggle(file: string) {
    setStarred((prev) => (prev.includes(file) ? prev.filter((f) => f !== file) : [...prev, file]))
  }

  return (
    <Card variant="flush">
      <CardContent flush>
        <CardToolbar>
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink
                  render={
                    <button aria-label="Files" type="button" onClick={() => setFolder("Project")} />
                  }
                >
                  Files
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>{folder}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <CardMeta className="ms-auto">
            {visible.length} {visible.length === 1 ? "file" : "files"}
          </CardMeta>
          <DropdownMenu>
            <DropdownMenuTrigger
              disabled={!active}
              render={<Button variant="ghost" size="sm" iconOnly aria-label="File actions" />}
            >
              <Ellipsis />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => active && toggle(active.name)}>
                {favorite ? <StarOff /> : <Star />}
                {favorite ? "Remove from starred" : "Add to starred"}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </CardToolbar>
        <div className="h-56">
          <ResizablePanelGroup orientation="horizontal">
            <ResizablePanel defaultSize="36%" minSize={100} maxSize="48%" sidebar>
              <ItemGroup inset render={<ul />}>
                {folders.map(({ name, Icon }) => (
                  <li key={name} className="flex">
                    <ItemButton
                      aria-current={folder === name ? "page" : undefined}
                      onClick={() => setFolder(name)}
                    >
                      <Icon />
                      <span>{name}</span>
                    </ItemButton>
                  </li>
                ))}
              </ItemGroup>
            </ResizablePanel>
            <ResizableHandle withHandle aria-label="Resize folders" />
            <ResizablePanel minSize={164}>
              <ScrollArea className="h-full">
                {visible.length === 0 ? (
                  <Empty compact className="h-full">
                    <Star />
                    <EmptyTitle>No starred files</EmptyTitle>
                    <Button size="sm" variant="outline" onClick={() => setFolder("Project")}>
                      Browse files
                    </Button>
                  </Empty>
                ) : (
                  <ItemGroup inset render={<ul />}>
                    {visible.map(({ name, Icon, tone }) => {
                      const isStarred = starred.includes(name)
                      const isSelected = active?.name === name
                      return (
                        <Item
                          key={name}
                          render={<li />}
                          size="flush"
                          data-selected={isSelected}
                          interactive
                        >
                          <ContextMenu>
                            <ContextMenuTrigger
                              render={
                                <ItemButton
                                  tone={tone}
                                  aria-pressed={isSelected}
                                  title={name}
                                  onClick={() => setSelected(name)}
                                  onContextMenu={() => setSelected(name)}
                                />
                              }
                            >
                              <Icon />
                              <span>{name}</span>
                            </ContextMenuTrigger>
                            <ContextMenuContent>
                              <ContextMenuItem onClick={() => toggle(name)}>
                                {isStarred ? <StarOff /> : <Star />}
                                {isStarred ? "Unstar" : "Star file"}
                              </ContextMenuItem>
                            </ContextMenuContent>
                          </ContextMenu>
                          <ItemActions reveal>
                            <Toggle
                              size="xs"
                              iconOnly
                              variant="star"
                              aria-label={"Star " + name}
                              pressed={isStarred}
                              onPressedChange={() => toggle(name)}
                            >
                              <Star />
                            </Toggle>
                          </ItemActions>
                        </Item>
                      )
                    })}
                  </ItemGroup>
                )}
              </ScrollArea>
            </ResizablePanel>
          </ResizablePanelGroup>
        </div>
      </CardContent>
    </Card>
  )
}
