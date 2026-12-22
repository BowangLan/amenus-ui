import * as React from "react"
import { Badge } from "@amenus/ui/components/badge"
import { Button } from "@amenus/ui/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardMeta,
  CardTitle,
} from "@amenus/ui/components/card"
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@amenus/ui/components/empty"
import { Separator } from "@amenus/ui/components/separator"
import { StatusBadge } from "@amenus/ui/components/status-badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@amenus/ui/components/tabs"
import { ArrowLeft, Check } from "@amenus/ui/lib/icons"
import type {
  CollectionCommand,
  CollectionDetailActivity,
  CollectionDetailField,
  CollectionItem,
  CollectionTone,
} from "@amenus/ui/patterns/bindings"
import { CommandConfirmDialog, useCommandRunner } from "@amenus/ui/patterns/row-actions"

export type DetailPageLayout = "basic" | "two-column" | "tabbed" | "stepped"
export type DetailSectionSeparation = "dividers" | "cards"
export type DetailPageDensity = "default" | "compact"

export type DetailBackAction = {
  label: string
  onBack: () => void
}

export type DetailSectionData = {
  id: string
  title: string
  description?: string
  properties?: readonly CollectionDetailField[]
  activity?: readonly CollectionDetailActivity[]
  items?: readonly { id: string; title: string; subtitle?: string; meta?: string }[]
}

export type DetailTabSpec = {
  value: string
  label: string
  count?: number
  summary?: string
  properties?: readonly CollectionDetailField[]
  sections?: readonly DetailSectionData[]
  activity?: readonly CollectionDetailActivity[]
}

export type DetailStepStatus = "completed" | "current" | "upcoming"

export type DetailStepSpec = {
  value: string
  label: string
  status?: DetailStepStatus
  summary?: string
  properties?: readonly CollectionDetailField[]
  sections?: readonly DetailSectionData[]
  activity?: readonly CollectionDetailActivity[]
}

export type DetailTabsBinding = {
  options: readonly DetailTabSpec[]
  active: string
  onChange: (value: string) => void
}

export type DetailStepsBinding = {
  options: readonly DetailStepSpec[]
  active: string
  onChange: (value: string) => void
}

export type DetailPageItem = {
  id: string
  code?: string
  title: string
  subtitle?: string
  status?: { label: string; tone?: CollectionTone }
  badges?: readonly { label: string; tone?: CollectionTone }[]
  summary?: string
  description?: string
  properties?: readonly CollectionDetailField[]
  activity?: readonly CollectionDetailActivity[]
}

export type DetailPageBindings = {
  item: DetailPageItem
  backAction?: DetailBackAction
  actions?: readonly CollectionCommand[]
  properties?: readonly CollectionDetailField[]
  description?: string
  activity?: readonly CollectionDetailActivity[]
  tabs?: DetailTabsBinding
  steps?: DetailStepsBinding
}

export type DetailHostValue = {
  item: CollectionItem
  backLabel: string
  onBack: () => void
  actions: readonly CollectionCommand[]
}

export const DetailHostContext = React.createContext<DetailHostValue | null>(null)

type ResolvedDetailContextValue = {
  layout: DetailPageLayout
  sectionSeparation: DetailSectionSeparation
  density: DetailPageDensity
  item?: DetailPageItem
  backAction?: DetailBackAction
  actions: readonly CollectionCommand[]
  runCommand: (cmd: CollectionCommand) => void
}

const ResolvedDetailContext = React.createContext<ResolvedDetailContextValue | null>(null)

export type DetailHeaderProps = {
  title?: string
  subtitle?: string
  backLabel?: string
}

export type DetailPropertiesProps = {
  title?: string
  properties?: readonly CollectionDetailField[]
}

export type DetailSectionProps = {
  title: string
  description?: string
  properties?: readonly CollectionDetailField[]
  activity?: readonly CollectionDetailActivity[]
  items?: readonly { id: string; title: string; subtitle?: string; meta?: string }[]
}

export type DetailAsideProps = {
  title?: string
  properties?: readonly CollectionDetailField[]
  description?: string
}

export type DetailTabsProps = {
  tabs: DetailTabsBinding
}

export type DetailStepsProps = {
  steps: DetailStepsBinding
}

type DetailPageBaseProps = {
  decisionId?: string
  density?: DetailPageDensity
  item?: DetailPageItem
  backAction?: DetailBackAction
  actions?: readonly CollectionCommand[]
  ariaLabel?: string
  children: React.ReactNode
}

export type DetailPageProps =
  | (DetailPageBaseProps & {
      layout: "basic"
      sectionSeparation?: DetailSectionSeparation
      separationDecisionId?: string
    })
  | (DetailPageBaseProps & {
      layout: "two-column"
      sectionSeparation?: never
      separationDecisionId?: never
    })
  | (DetailPageBaseProps & {
      layout: "tabbed"
      sectionSeparation?: never
      separationDecisionId?: never
    })
  | (DetailPageBaseProps & {
      layout: "stepped"
      sectionSeparation?: never
      separationDecisionId?: never
    })

function renderToneBadge(label: string, tone: CollectionTone = "neutral") {
  if (tone === "danger") {
    return (
      <Badge variant="secondary" intent="danger">
        {label}
      </Badge>
    )
  }
  return <StatusBadge tone={tone}>{label}</StatusBadge>
}

function renderPropertyList(
  properties: readonly CollectionDetailField[],
  variant: "grid" | "rail",
) {
  if (properties.length === 0) return null
  return (
    <dl data-slot={variant === "rail" ? "detail-page-properties-rail" : "detail-page-properties"}>
      {properties.map((field) => (
        <div key={field.label} data-slot="detail-page-property">
          <dt data-slot="detail-page-property-label">{field.label}</dt>
          <dd data-slot="detail-page-property-value">{field.value}</dd>
        </div>
      ))}
    </dl>
  )
}

function renderSeparatedActivity(activity: readonly CollectionDetailActivity[]) {
  if (activity.length === 0) return null
  return (
    <ul data-slot="detail-page-separated-list">
      {activity.map((entry) => (
        <li key={entry.id} data-slot="detail-page-separated-row">
          <span>
            {entry.actor && <strong>{entry.actor} </strong>}
            {entry.text}
          </span>
          <CardMeta>{entry.time}</CardMeta>
        </li>
      ))}
    </ul>
  )
}

function renderSeparatedItems(
  items: readonly { id: string; title: string; subtitle?: string; meta?: string }[],
) {
  if (items.length === 0) return null
  return (
    <ul data-slot="detail-page-separated-list">
      {items.map((entry) => (
        <li key={entry.id} data-slot="detail-page-separated-row">
          <div>
            <div>{entry.title}</div>
            {entry.subtitle && <CardMeta>{entry.subtitle}</CardMeta>}
          </div>
          {entry.meta && <CardMeta>{entry.meta}</CardMeta>}
        </li>
      ))}
    </ul>
  )
}

function renderSectionBody(data: {
  description?: string
  properties?: readonly CollectionDetailField[]
  activity?: readonly CollectionDetailActivity[]
  items?: readonly { id: string; title: string; subtitle?: string; meta?: string }[]
}) {
  return (
    <>
      {data.description && <p data-slot="detail-page-prose">{data.description}</p>}
      {data.properties && data.properties.length > 0 && renderPropertyList(data.properties, "grid")}
      {data.items && data.items.length > 0 && renderSeparatedItems(data.items)}
      {data.activity && data.activity.length > 0 && renderSeparatedActivity(data.activity)}
    </>
  )
}

export function DetailHeader({ title, subtitle, backLabel }: DetailHeaderProps) {
  const ctx = React.useContext(ResolvedDetailContext)
  const backRef = React.useRef<HTMLButtonElement>(null)
  const item = ctx?.item

  React.useEffect(() => {
    if (ctx?.backAction) {
      backRef.current?.focus()
    }
  }, [ctx?.backAction, item?.id])

  const resolvedTitle = title ?? item?.title ?? "Details"
  const resolvedSubtitle = subtitle ?? item?.subtitle ?? item?.summary

  return (
    <header data-slot="detail-page-header">
      {ctx?.backAction && (
        <div>
          <Button
            ref={backRef}
            type="button"
            variant="ghost"
            size="sm"
            onClick={ctx.backAction.onBack}
          >
            <ArrowLeft />
            {backLabel ?? ctx.backAction.label}
          </Button>
        </div>
      )}
      <div data-slot="detail-page-header-bar">
        <div data-slot="detail-page-title-group">
          {(item?.code || item?.status || (item?.badges && item.badges.length > 0)) && (
            <div data-slot="detail-page-meta">
              {item.code && <span>{item.code}</span>}
              {item.status && renderToneBadge(item.status.label, item.status.tone)}
              {item.badges?.map((badge) => (
                <Badge key={badge.label} variant="secondary">
                  {badge.label}
                </Badge>
              ))}
            </div>
          )}
          <h1 data-slot="detail-page-title">{resolvedTitle}</h1>
          {resolvedSubtitle && <p data-slot="detail-page-subtitle">{resolvedSubtitle}</p>}
        </div>
        {ctx && ctx.actions.length > 0 && (
          <div data-slot="detail-page-actions">
            {ctx.actions.map((cmd) => {
              const Icon = cmd.icon
              return (
                <Button
                  key={cmd.id}
                  type="button"
                  size="sm"
                  variant={cmd.destructive ? "destructive" : cmd.primary ? "default" : "outline"}
                  disabled={cmd.disabled}
                  onClick={() => ctx.runCommand(cmd)}
                >
                  {Icon && <Icon />}
                  {cmd.label}
                </Button>
              )
            })}
          </div>
        )}
      </div>
    </header>
  )
}

export function DetailProperties({ title, properties }: DetailPropertiesProps) {
  const ctx = React.useContext(ResolvedDetailContext)
  const resolved = properties ?? ctx?.item?.properties ?? []
  if (resolved.length === 0) return null

  return (
    <section data-slot="detail-page-section" aria-label={title ?? "Properties"}>
      {title && <h2 data-slot="detail-page-section-heading">{title}</h2>}
      {renderPropertyList(resolved, "grid")}
    </section>
  )
}

export function DetailSection({
  title,
  description,
  properties,
  activity,
  items,
}: DetailSectionProps) {
  const ctx = React.useContext(ResolvedDetailContext)
  const resolvedDescription =
    description ??
    (!properties && !activity && !items
      ? (ctx?.item?.description ?? ctx?.item?.summary)
      : undefined)
  const resolvedActivity =
    activity ?? (!description && !properties && !items ? ctx?.item?.activity : undefined)

  return (
    <section data-slot="detail-page-section" aria-label={title}>
      <h2 data-slot="detail-page-section-heading">{title}</h2>
      {renderSectionBody({
        description: resolvedDescription,
        properties,
        activity: resolvedActivity,
        items,
      })}
    </section>
  )
}

export function DetailAside({ title = "Properties", properties, description }: DetailAsideProps) {
  const ctx = React.useContext(ResolvedDetailContext)
  const resolvedProperties = properties ?? ctx?.item?.properties ?? []

  return (
    <aside data-slot="detail-page-aside" aria-label={title}>
      <Card size="sm">
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </CardHeader>
        <CardContent>
          {resolvedProperties.length > 0 ? (
            renderPropertyList(resolvedProperties, "rail")
          ) : (
            <Empty>
              <EmptyHeader>
                <EmptyTitle>No properties</EmptyTitle>
                <EmptyDescription>Structured metadata will appear here.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          )}
        </CardContent>
      </Card>
    </aside>
  )
}

export function DetailTabs({ tabs }: DetailTabsProps) {
  return (
    <Tabs value={tabs.active} onValueChange={(next) => next && tabs.onChange(String(next))}>
      <TabsList aria-label="Detail sections">
        {tabs.options.map((tab) => (
          <TabsTrigger key={tab.value} value={tab.value}>
            {tab.label}
            {tab.count !== undefined && <CardMeta>{tab.count}</CardMeta>}
          </TabsTrigger>
        ))}
      </TabsList>
      {tabs.options.map((tab) => (
        <TabsContent key={tab.value} value={tab.value}>
          <Card>
            <CardContent>
              <div data-slot="detail-page-stack">
                {tab.summary && (
                  <section data-slot="detail-page-section">
                    <p data-slot="detail-page-prose">{tab.summary}</p>
                  </section>
                )}
                {tab.properties && tab.properties.length > 0 && (
                  <section data-slot="detail-page-section" aria-label="Properties">
                    {renderPropertyList(tab.properties, "grid")}
                  </section>
                )}
                {tab.sections?.map((section, idx) => (
                  <React.Fragment key={section.id}>
                    {(idx > 0 || tab.summary || (tab.properties && tab.properties.length > 0)) && (
                      <div data-slot="detail-page-full-divider">
                        <Separator />
                      </div>
                    )}
                    <section data-slot="detail-page-section" aria-label={section.title}>
                      <h2 data-slot="detail-page-section-heading">{section.title}</h2>
                      {renderSectionBody(section)}
                    </section>
                  </React.Fragment>
                ))}
                {tab.activity && tab.activity.length > 0 && (
                  <>
                    <div data-slot="detail-page-full-divider">
                      <Separator />
                    </div>
                    <section data-slot="detail-page-section" aria-label="Activity">
                      <h2 data-slot="detail-page-section-heading">Activity</h2>
                      {renderSeparatedActivity(tab.activity)}
                    </section>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      ))}
    </Tabs>
  )
}

export function DetailSteps({ steps }: DetailStepsProps) {
  const activeIndex = Math.max(
    0,
    steps.options.findIndex((s) => s.value === steps.active),
  )
  const activeStep = steps.options[activeIndex] ?? steps.options[0]

  return (
    <div data-slot="detail-page-main">
      <nav aria-label="Workflow steps">
        <ol data-slot="detail-page-steps">
          {steps.options.map((step, index) => {
            const derivedStatus: DetailStepStatus =
              step.status ??
              (index < activeIndex ? "completed" : index === activeIndex ? "current" : "upcoming")
            return (
              <li key={step.value}>
                <Button
                  type="button"
                  size="sm"
                  variant={derivedStatus === "current" ? "default" : "outline"}
                  aria-current={derivedStatus === "current" ? "step" : undefined}
                  onClick={() => steps.onChange(step.value)}
                >
                  <Badge variant={derivedStatus === "completed" ? "default" : "secondary"}>
                    {derivedStatus === "completed" ? <Check aria-hidden="true" /> : index + 1}
                  </Badge>
                  <span>{step.label}</span>
                </Button>
              </li>
            )
          })}
        </ol>
      </nav>
      {activeStep && (
        <Card>
          <CardHeader>
            <CardTitle>{activeStep.label}</CardTitle>
            {activeStep.summary && <CardDescription>{activeStep.summary}</CardDescription>}
          </CardHeader>
          <CardContent>
            <div data-slot="detail-page-stack">
              {activeStep.properties && activeStep.properties.length > 0 && (
                <section data-slot="detail-page-section" aria-label="Step details">
                  {renderPropertyList(activeStep.properties, "grid")}
                </section>
              )}
              {activeStep.sections?.map((section, idx) => (
                <React.Fragment key={section.id}>
                  {(idx > 0 || (activeStep.properties && activeStep.properties.length > 0)) && (
                    <div data-slot="detail-page-full-divider">
                      <Separator />
                    </div>
                  )}
                  <section data-slot="detail-page-section" aria-label={section.title}>
                    <h2 data-slot="detail-page-section-heading">{section.title}</h2>
                    {renderSectionBody(section)}
                  </section>
                </React.Fragment>
              ))}
              {activeStep.activity && activeStep.activity.length > 0 && (
                <>
                  <div data-slot="detail-page-full-divider">
                    <Separator />
                  </div>
                  <section data-slot="detail-page-section" aria-label="Activity">
                    <h2 data-slot="detail-page-section-heading">Activity</h2>
                    {renderSeparatedActivity(activeStep.activity)}
                  </section>
                </>
              )}
            </div>
          </CardContent>
          <CardFooter>
            <div data-slot="detail-page-step-footer">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={activeIndex <= 0}
                onClick={() => {
                  const prev = steps.options[activeIndex - 1]
                  if (prev) steps.onChange(prev.value)
                }}
              >
                Previous step
              </Button>
              <CardMeta>
                Step {activeIndex + 1} of {steps.options.length}
              </CardMeta>
              <Button
                type="button"
                size="sm"
                disabled={activeIndex >= steps.options.length - 1}
                onClick={() => {
                  const next = steps.options[activeIndex + 1]
                  if (next) steps.onChange(next.value)
                }}
              >
                Next step
              </Button>
            </div>
          </CardFooter>
        </Card>
      )}
    </div>
  )
}

export function DetailPage(props: DetailPageProps) {
  const {
    layout,
    density = "default",
    item: itemProp,
    backAction: backProp,
    actions: actionsProp,
    ariaLabel,
    children,
  } = props
  const sectionSeparation: DetailSectionSeparation =
    layout === "basic" ? (props.sectionSeparation ?? "dividers") : "dividers"

  const host = React.useContext(DetailHostContext)
  const { pending, clearPending, run } = useCommandRunner()

  const item: DetailPageItem | undefined =
    itemProp ??
    (host
      ? {
          id: host.item.id,
          code: host.item.code,
          title: host.item.title,
          subtitle: host.item.subtitle,
          status: host.item.status,
          badges: host.item.badges,
          summary: host.item.detail?.summary,
          description: host.item.detail?.description,
          properties: host.item.detail?.properties,
          activity: host.item.detail?.activity,
        }
      : undefined)

  const onBack = backProp?.onBack ?? host?.onBack
  const backAction: DetailBackAction | undefined =
    backProp ?? (host ? { label: host.backLabel, onBack: host.onBack } : undefined)
  const actions = actionsProp ?? host?.actions ?? []

  React.useEffect(() => {
    if (!onBack) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented && !pending) {
        onBack()
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [onBack, pending])

  const childArray = React.Children.toArray(children)
  const headerNode = childArray.find((c) => React.isValidElement(c) && c.type === DetailHeader)
  const asideNode = childArray.find((c) => React.isValidElement(c) && c.type === DetailAside)
  const tabsNode = childArray.find((c) => React.isValidElement(c) && c.type === DetailTabs)
  const stepsNode = childArray.find((c) => React.isValidElement(c) && c.type === DetailSteps)
  const bodyNodes = childArray.filter(
    (c) =>
      React.isValidElement(c) &&
      c.type !== DetailHeader &&
      c.type !== DetailAside &&
      c.type !== DetailTabs &&
      c.type !== DetailSteps,
  )

  const renderBodyStack = (nodes: React.ReactNode[], asCards: boolean) => {
    if (nodes.length === 0) return null
    if (asCards) {
      return (
        <div data-slot="detail-page-stack-cards">
          {nodes.map((node, index) => (
            <Card key={index}>
              <CardContent>{node}</CardContent>
            </Card>
          ))}
        </div>
      )
    }
    return (
      <Card>
        <CardContent>
          <div data-slot="detail-page-stack">
            {nodes.map((node, index) => (
              <React.Fragment key={index}>
                {index > 0 && (
                  <div data-slot="detail-page-full-divider">
                    <Separator />
                  </div>
                )}
                {node}
              </React.Fragment>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  const contextValue: ResolvedDetailContextValue = {
    layout,
    sectionSeparation,
    density,
    item,
    backAction,
    actions,
    runCommand: run,
  }

  return (
    <ResolvedDetailContext.Provider value={contextValue}>
      <article
        aria-label={ariaLabel ?? item?.title ?? "Detail page"}
        data-slot="detail-page"
        data-layout={layout}
        data-density={density}
      >
        {headerNode}
        {layout === "two-column" ? (
          <div data-slot="detail-page-two-column">
            <div data-slot="detail-page-main">{renderBodyStack(bodyNodes, false)}</div>
            {asideNode}
          </div>
        ) : layout === "tabbed" ? (
          <div data-slot="detail-page-main">
            {renderBodyStack(bodyNodes, false)}
            {tabsNode}
          </div>
        ) : layout === "stepped" ? (
          <div data-slot="detail-page-main">
            {renderBodyStack(bodyNodes, false)}
            {stepsNode}
          </div>
        ) : (
          renderBodyStack(bodyNodes, sectionSeparation === "cards")
        )}
        <CommandConfirmDialog pending={pending} onClose={clearPending} />
      </article>
    </ResolvedDetailContext.Provider>
  )
}
