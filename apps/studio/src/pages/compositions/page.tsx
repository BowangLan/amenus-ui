import { useState } from "react"
import { useParams } from "react-router"
import { Button } from "@amenus/ui/components/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@amenus/ui/components/card"
import {
  useAssetCatalogBindings,
  useCustomerDirectoryBindings,
  useIssueTriageBindings,
  useSupportInboxBindings,
  useTransferMonitorBindings,
} from "../../compositions/bindings"
import { AssetCatalogPage } from "../../compositions/AssetCatalog.ui"
import { CustomerDirectoryPage } from "../../compositions/CustomerDirectory.ui"
import { IssueTriagePage } from "../../compositions/IssueTriage.ui"
import { SupportInboxPage } from "../../compositions/SupportInbox.ui"
import { TransferMonitorPage } from "../../compositions/TransferMonitor.ui"

const demos = [
  { id: "customers", label: "Customer Directory" },
  { id: "issues", label: "Issue Triage" },
  { id: "assets", label: "Asset Catalog" },
  { id: "transfers", label: "Transfer Monitor" },
  { id: "support", label: "Support Inbox" },
] as const

type DemoId = (typeof demos)[number]["id"]

function CustomerDemo({ onLog }: { onLog: (msg: string) => void }) {
  const bindings = useCustomerDirectoryBindings(onLog)
  return <CustomerDirectoryPage bindings={bindings} />
}

function IssueDemo({ onLog }: { onLog: (msg: string) => void }) {
  const bindings = useIssueTriageBindings(onLog)
  return <IssueTriagePage bindings={bindings} />
}

function AssetDemo({ onLog }: { onLog: (msg: string) => void }) {
  const bindings = useAssetCatalogBindings(onLog)
  return <AssetCatalogPage bindings={bindings} />
}

function TransferDemo({ onLog }: { onLog: (msg: string) => void }) {
  const bindings = useTransferMonitorBindings(onLog)
  return <TransferMonitorPage bindings={bindings} />
}

function SupportDemo({ onLog }: { onLog: (msg: string) => void }) {
  const bindings = useSupportInboxBindings(onLog)
  return <SupportInboxPage bindings={bindings} />
}

export default function CompositionsPage() {
  const { id } = useParams()
  const [active, setActive] = useState<DemoId>(
    demos.some((d) => d.id === id) ? (id as DemoId) : "customers",
  )
  const [lastAction, setLastAction] = useState<string>("")

  const current: DemoId = demos.some((d) => d.id === id) ? (id as DemoId) : active

  return (
    <main className="mx-auto grid max-w-6xl gap-(--ui-space-section) p-(--ui-space-section)">
      <header className="flex flex-wrap items-center justify-between gap-(--ui-space-inline)">
        <div>
          <h1 className="text-lg font-semibold">Constrained JSX Collection Compositions</h1>
          <p className="text-sm text-muted-foreground">
            Generated from natural-language product requirements and verified by{" "}
            <code>pnpm check:compositions</code>.
          </p>
        </div>
        <nav aria-label="Collection demos" className="flex flex-wrap gap-(--ui-space-tight)">
          {demos.map((demo) => (
            <Button
              key={demo.id}
              size="sm"
              variant={current === demo.id ? "default" : "outline"}
              onClick={() => {
                setActive(demo.id)
                setLastAction("")
              }}
            >
              {demo.label}
            </Button>
          ))}
        </nav>
      </header>

      {lastAction && (
        <Card size="sm">
          <CardHeader>
            <CardTitle>Last command</CardTitle>
            <CardDescription>
              <output data-testid="action-log">{lastAction}</output>
            </CardDescription>
          </CardHeader>
        </Card>
      )}

      {current === "customers" && <CustomerDemo onLog={setLastAction} />}
      {current === "issues" && <IssueDemo onLog={setLastAction} />}
      {current === "assets" && <AssetDemo onLog={setLastAction} />}
      {current === "transfers" && <TransferDemo onLog={setLastAction} />}
      {current === "support" && <SupportDemo onLog={setLastAction} />}
    </main>
  )
}
