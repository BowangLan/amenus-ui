"use client"

import { useEffect, useState } from "react"
import {
  CircleCheck,
  CircleDashed,
  GitBranch,
  RotateCw,
  Terminal,
  Timer,
} from "@amenus/ui/lib/icons"
import {
  CardStatus,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@amenus/ui/components/card"
import { StatusBadge } from "@amenus/ui/components/status-badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@amenus/ui/components/tabs"
import { Skeleton } from "@amenus/ui/components/skeleton"
import {
  TraceRow,
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@amenus/ui/components/trace"
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
} from "@amenus/ui/components/code-block"
import { Button } from "@amenus/ui/components/button"
import { Spinner } from "@amenus/ui/components/spinner"

const steps = [
  { title: "Install dependencies", seconds: 4, detail: "Installed 248 packages" },
  { title: "Compile project", seconds: 12, detail: "Built 42 modules" },
  { title: "Upload assets", seconds: 3, detail: "Uploaded 1.2 MB" },
]
const duration = steps.reduce((total, step) => total + step.seconds, 0)

export default function BuildMonitor() {
  const [completed, setCompleted] = useState(steps.length)
  const current = steps[completed]
  const log = [
    ...steps.slice(0, completed).map((step) => step.detail),
    current ? current.title + "…" : `Done in ${duration}s`,
  ].join("\n")

  useEffect(() => {
    if (!current) return
    const timer = setTimeout(() => setCompleted((count) => count + 1), 600)
    return () => clearTimeout(timer)
  }, [current])

  return (
    <Card className="gap-(--ui-space-group)">
      <CardHeader>
        <CardTitle>Production build</CardTitle>
        <CardDescription size="sm" className="flex items-center gap-(--ui-space-tight)">
          studio-web
          <GitBranch aria-hidden="true" className="ms-1" />
          <code>main</code>
        </CardDescription>
        <CardAction>
          <StatusBadge tone={current ? "neutral" : "success"}>
            {current ? "Building" : "Ready"}
          </StatusBadge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="steps">
          <TabsList variant="line" aria-label="Build details" bordered>
            <TabsTrigger value="steps">Steps</TabsTrigger>
            <TabsTrigger value="logs">Build log</TabsTrigger>
          </TabsList>
          <TabsContent value="steps">
            <Trace variant="steps">
              {steps.map((step, index) =>
                index < completed ? (
                  <TraceCollapsible key={step.title}>
                    <TraceCollapsibleTrigger>
                      <TraceLine status="success" className="flex-1">
                        <TraceIcon>
                          <CircleCheck />
                        </TraceIcon>
                        <TraceTitle>{step.title}</TraceTitle>
                        <TraceDescription>{step.seconds}s</TraceDescription>
                      </TraceLine>
                    </TraceCollapsibleTrigger>
                    <TraceCollapsibleContent>{step.detail}</TraceCollapsibleContent>
                  </TraceCollapsible>
                ) : (
                  <TraceRow key={step.title}>
                    <div className="min-w-0 flex-1">
                      <TraceLine status={index === completed ? "running" : "pending"}>
                        <TraceIcon>
                          {index === completed ? <Spinner /> : <CircleDashed />}
                        </TraceIcon>
                        <TraceTitle>{step.title}</TraceTitle>
                      </TraceLine>
                    </div>
                    <Skeleton variant="value" />
                  </TraceRow>
                ),
              )}
            </Trace>
          </TabsContent>
          <TabsContent value="logs">
            <CodeBlock size="sm">
              <CodeBlockHeader>
                <CodeBlockTitle>
                  <Terminal aria-hidden="true" />
                  pnpm build
                </CodeBlockTitle>
                <CodeBlockActions>
                  <CodeBlockCopyButton value={log} title="Copy build log" />
                </CodeBlockActions>
              </CodeBlockHeader>
              <CodeBlockContent wrap>{log}</CodeBlockContent>
            </CodeBlock>
          </TabsContent>
        </Tabs>
      </CardContent>
      <CardFooter className="justify-between">
        <CardStatus>
          <Timer aria-hidden="true" />
          {current ? `Step ${completed + 1} of ${steps.length}` : `Built in ${duration}s`}
        </CardStatus>
        <Button variant="outline" size="sm" disabled={!!current} onClick={() => setCompleted(0)}>
          <RotateCw data-icon="inline-start" />
          {current ? "Rebuilding…" : "Rebuild"}
        </Button>
      </CardFooter>
    </Card>
  )
}
