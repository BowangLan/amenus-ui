import { useSearchParams } from "react-router"
import MenubarHeader from "@amenus/ui/blocks/menu-bar/transfers"
import TabbedHeader from "@amenus/ui/blocks/app-header/tabbed"
import TransferMonitor from "@amenus/ui/blocks/data-table/monitor"
import InspectorCard from "@amenus/ui/blocks/detail-inspector/card"
import DockedInspector from "@amenus/ui/blocks/detail-inspector/docked"
import SidebarFilters from "@amenus/ui/blocks/sidebar/filters"
import LiveStats from "@amenus/ui/blocks/stats/live"
import StatusBar from "@amenus/ui/blocks/status-bar/default"
import CompactStatusBar from "@amenus/ui/blocks/status-bar/compact"
import ActionBar from "@amenus/ui/blocks/toolbar/action-bar"
import TransferList from "@amenus/ui/blocks/transfer-list/default"
import { Button } from "@amenus/ui/components/button"
import { Card, CardContent, CardHeader, CardTitle } from "@amenus/ui/components/card"
import { Progress, ProgressLabel, ProgressValue } from "@amenus/ui/components/progress"
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@amenus/ui/components/resizable"
import { Separator } from "@amenus/ui/components/separator"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@amenus/ui/components/sheet"
import { PanelLeft } from "@amenus/ui/lib/icons"
import { TransferProvider, useTransfers } from "@amenus/ui/lib/transfers"

function ClassicWorkspace() {
  const { selected, inspector } = useTransfers()
  return (
    <main
      aria-label="Classic transfer workspace"
      className="transfer-workspace flex min-w-0 flex-col overflow-auto"
    >
      <div className="flex items-start gap-(--ui-space-inline) px-(--ui-space-group) py-(--ui-space-inline)">
        <Sheet>
          <SheetTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                className="md:hidden"
                aria-label="Transfer filters"
              />
            }
          >
            <PanelLeft />
          </SheetTrigger>
          <SheetContent side="left">
            <SheetHeader>
              <SheetTitle>Transfer filters</SheetTitle>
            </SheetHeader>
            <SidebarFilters className="h-full" variant="sidebar" />
          </SheetContent>
        </Sheet>
        <div className="min-w-0 flex-1">
          <MenubarHeader />
        </div>
      </div>
      <Separator />
      <div className="px-(--ui-space-group) py-(--ui-space-inline)">
        <ActionBar shortcuts />
      </div>
      <Separator />
      <div className="flex min-h-72 flex-1">
        <aside aria-label="Transfer filters" className="hidden w-56 shrink-0 md:block">
          <SidebarFilters className="h-full" variant="sidebar" />
        </aside>
        <div className="hidden md:block">
          <Separator orientation="vertical" />
        </div>
        <div className="min-w-0 flex-1">
          <ResizablePanelGroup orientation="vertical">
            <ResizablePanel minSize="25%">
              <TransferMonitor fill />
            </ResizablePanel>
            {selected && inspector && (
              <>
                <ResizableHandle />
                <ResizablePanel defaultSize="39%" minSize="15%">
                  <div className="h-full overflow-auto p-(--ui-space-group)">
                    <DockedInspector />
                  </div>
                </ResizablePanel>
              </>
            )}
          </ResizablePanelGroup>
        </div>
      </div>
      <Separator />
      <div className="px-(--ui-space-group) py-(--ui-space-inline)">
        <StatusBar />
      </div>
    </main>
  )
}

function TransferStats() {
  const { rows } = useTransfers()
  const states = ["Downloading", "Seeding", "Paused", "Queued", "Completed"]
  return (
    <Card>
      <CardHeader>
        <CardTitle>Queue by status</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-(--ui-space-section) md:grid-cols-3">
        {states.map((status) => {
          const count = rows.filter((row) => row.status === status).length
          return (
            <Progress key={status} value={count} max={Math.max(1, rows.length)}>
              <ProgressLabel>{status}</ProgressLabel>
              <ProgressValue>{() => count + " of " + rows.length}</ProgressValue>
            </Progress>
          )
        })}
      </CardContent>
    </Card>
  )
}

function TabloWorkspace() {
  const { selected, inspector, view } = useTransfers()
  const [search, setSearch] = useSearchParams()
  const dark = search.get("scheme") !== "light"
  function toggleTheme() {
    const next = new URLSearchParams(search)
    next.set("scheme", dark ? "light" : "dark")
    setSearch(next, { preventScrollReset: true })
  }
  const showDetails = inspector && selected
  return (
    <main
      aria-label="Tablo transfer workspace"
      className="transfer-workspace flex min-w-0 flex-col overflow-auto"
    >
      <div className="px-(--ui-space-group) py-(--ui-space-inline)">
        <TabbedHeader shortcuts dark={dark} onToggleTheme={toggleTheme} />
      </div>
      <Separator />
      <div className="grid min-h-64 flex-1 grid-cols-1 content-start gap-(--ui-space-section) overflow-auto p-(--ui-space-group)">
        <div
          className={
            showDetails
              ? "grid gap-(--ui-space-group) lg:grid-cols-[minmax(0,2fr)_minmax(19rem,1fr)]"
              : "grid"
          }
        >
          <LiveStats />
          {showDetails && <InspectorCard />}
        </div>
        {view === "Torrents" ? <TransferList /> : <TransferStats />}
      </div>
      <Separator />
      <div className="px-(--ui-space-group) py-(--ui-space-inline)">
        <CompactStatusBar />
      </div>
    </main>
  )
}

export function ClassicRecreation() {
  return (
    <TransferProvider>
      <ClassicWorkspace />
    </TransferProvider>
  )
}

export function TabloRecreation() {
  return (
    <TransferProvider>
      <TabloWorkspace />
    </TransferProvider>
  )
}
