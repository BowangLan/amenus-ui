import { useState } from "react"
import { CircleCheck, FolderOpen, Info, Plus, TriangleAlert, X } from "@amenus/ui/lib/icons"
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@amenus/ui/components/alert"
import { Button } from "@amenus/ui/components/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@amenus/ui/components/empty"
import { Progress, ProgressLabel, ProgressValue } from "@amenus/ui/components/progress"
import { SegmentMap } from "@amenus/ui/components/segment-map"
import { Skeleton } from "@amenus/ui/components/skeleton"
import { Spinner } from "@amenus/ui/components/spinner"
import { useToastManager } from "@amenus/ui/components/toast"

import type { ComponentGuide } from "./types"

function UploadProgressExample() {
  const [value, setValue] = useState(64)
  return (
    <div className="grid w-full max-w-sm gap-3">
      <Progress value={value}>
        <ProgressLabel>Uploading release bundle</ProgressLabel>
        <ProgressValue />
      </Progress>
      <div className="flex gap-2">
        <Button size="sm" variant="outline" onClick={() => setValue((v) => Math.max(0, v - 20))}>
          -20%
        </Button>
        <Button size="sm" variant="outline" onClick={() => setValue((v) => Math.min(100, v + 20))}>
          +20%
        </Button>
      </div>
    </div>
  )
}

function ToastActionExample() {
  const toast = useToastManager()
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        variant="outline"
        onClick={() =>
          toast.add({
            title: "Project archived",
            description: "Design tokens v2 was moved to the archive.",
          })
        }
      >
        Archive project
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast.add({
            title: "Deployment complete",
            description: "Production build is now live on all regions.",
          })
        }
      >
        Trigger success toast
      </Button>
    </div>
  )
}

export const feedbackGuides: Record<string, ComponentGuide> = {
  alert: {
    summary:
      "Inline callout banner for important contextual notices, warnings, and destructive errors with automatic text wrapping.",
    anatomyPreview: () => (
      <Alert className="w-full max-w-sm">
        <Info />
        <AlertTitle>New profile tokens available</AlertTitle>
        <AlertDescription>
          Run pnpm check:profiles after updating neutral or profile role values.
        </AlertDescription>
        <AlertAction>
          <Button size="xs" variant="outline">
            Review
          </Button>
        </AlertAction>
      </Alert>
    ),
    useCases: [
      {
        title: "Contextual warning and error callouts",
        description:
          "Surface billing limits or failed actions directly above the relevant section.",
        preview: () => (
          <div className="grid w-full max-w-md gap-3">
            <Alert>
              <Info />
              <AlertTitle>New profile tokens available</AlertTitle>
              <AlertDescription>
                Run pnpm check:profiles after updating neutral or profile role values.
              </AlertDescription>
            </Alert>
            <Alert variant="destructive">
              <TriangleAlert />
              <AlertTitle>API key revoked</AlertTitle>
              <AlertDescription>
                Generate a replacement key to resume webhook deliveries.
              </AlertDescription>
            </Alert>
          </div>
        ),
        code: `import { Alert, AlertDescription, AlertTitle } from "@amenus/ui/components/alert"
import { TriangleAlert } from "@amenus/ui/lib/icons"

export function ApiKeyWarning() {
  return (
    <Alert variant="destructive">
      <TriangleAlert />
      <AlertTitle>API key revoked</AlertTitle>
      <AlertDescription>
        Generate a replacement key to resume webhook deliveries.
      </AlertDescription>
    </Alert>
  )
}`,
      },
    ],
  },
  empty: {
    summary:
      "Structured empty state placeholder with icon media, title, description, and primary recovery action.",
    useCases: [
      {
        title: "Empty project list with creation CTA",
        description:
          "Guide users toward their first action when a collection or search returns no items.",
        preview: () => (
          <Empty className="w-full max-w-md border">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <FolderOpen />
              </EmptyMedia>
              <EmptyTitle>No projects yet</EmptyTitle>
              <EmptyDescription>
                Create your first workspace project to start tracking releases.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button size="sm">
                <Plus /> New project
              </Button>
            </EmptyContent>
          </Empty>
        ),
        code: `import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@amenus/ui/components/empty"
import { Button } from "@amenus/ui/components/button"
import { FolderOpen, Plus } from "@amenus/ui/lib/icons"

export function EmptyProjects() {
  return (
    <Empty className="border">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <FolderOpen />
        </EmptyMedia>
        <EmptyTitle>No projects yet</EmptyTitle>
        <EmptyDescription>
          Create your first workspace project to start tracking releases.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size="sm"><Plus /> New project</Button>
      </EmptyContent>
    </Empty>
  )
}`,
      },
    ],
  },
  "segment-map": {
    summary:
      "Show the state of ordered pieces or capacity slots. Use Progress for a single overall percentage.",
    useCases: [
      {
        title: "Piece availability",
        description:
          "Supply strengths from 0 to 1 and describe the distribution in the accessible label. Discrete marks show missing, partial and complete pieces. Intensity preserves intermediate values. Spaced separates individual slots.",
        preview: () => (
          <SegmentMap
            className="w-full"
            variant="intensity"
            values={[1, 0, 0.25, 1, 0.75, 1]}
            aria-label="Three complete pieces, two partial and one missing"
          />
        ),
        code: `import { SegmentMap } from "@amenus/ui/components/segment-map"

export function Availability() {
  return (
    <SegmentMap
      variant="intensity"
      values={[1, 0, 0.25, 1, 0.75, 1]}
      aria-label="Three complete pieces, two partial and one missing"
    />
  )
}`,
      },
    ],
  },
  progress: {
    summary:
      "Determinate progress bar with accessible label and percentage readout that respects reduced-motion preferences.",
    useCases: [
      {
        title: "File upload progress bar",
        description: "Pair ProgressLabel and ProgressValue for clear transfer feedback.",
        preview: () => <UploadProgressExample />,
        code: `import { Progress, ProgressLabel, ProgressValue } from "@amenus/ui/components/progress"

export function UploadProgress({ value }: { value: number }) {
  return (
    <Progress value={value}>
      <ProgressLabel>Uploading release bundle</ProgressLabel>
      <ProgressValue />
    </Progress>
  )
}`,
      },
    ],
  },
  skeleton: {
    summary:
      "Low-contrast loading placeholder for text lines, avatars, and cards while asynchronous data resolves.",
    useCases: [
      {
        title: "Profile row loading placeholder",
        description: "Mirror the final layout geometry to prevent layout shift when data arrives.",
        preview: () => (
          <div className="flex w-full max-w-xs items-center gap-3">
            <Skeleton className="size-9 rounded-full" />
            <div className="grid flex-1 gap-1.5">
              <Skeleton className="h-3.5 w-32" />
              <Skeleton className="h-3 w-48" />
            </div>
          </div>
        ),
        code: `import { Skeleton } from "@amenus/ui/components/skeleton"

export function MemberRowSkeleton() {
  return (
    <div className="flex items-center gap-3">
      <Skeleton className="size-9 rounded-full" />
      <div className="grid gap-1.5">
        <Skeleton className="h-3.5 w-32" />
        <Skeleton className="h-3 w-48" />
      </div>
    </div>
  )
}`,
      },
    ],
  },
  spinner: {
    summary:
      "Accessible indeterminate loading indicator sized to match inline icons and buttons, respecting reduced motion.",
    useCases: [
      {
        title: "Inline button and status loading state",
        description: "Place Spinner directly inside a disabled Button or alongside a status label.",
        preview: () => (
          <div className="flex flex-wrap items-center gap-3">
            <Button disabled>
              <Spinner /> Syncing…
            </Button>
            <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
              <Spinner /> Checking for updates
            </span>
          </div>
        ),
        code: `import { Button } from "@amenus/ui/components/button"
import { Spinner } from "@amenus/ui/components/spinner"

export function SyncButton() {
  return (
    <Button disabled>
      <Spinner /> Syncing…
    </Button>
  )
}`,
      },
    ],
  },
  toast: {
    summary:
      "Non-blocking transient notification stack managed via Base UI's toastManager for confirmations and background updates.",
    anatomyPreview: () => (
      <div
        data-slot="toast"
        className="w-full max-w-sm rounded-xl border-(length:--ui-popup-ring) border-overlay-border bg-popover text-popover-foreground shadow-popup"
      >
        <div
          data-slot="toast-content"
          className="flex items-center gap-(--ui-space-row) overflow-hidden p-(--ui-space-group)"
        >
          <CircleCheck className="size-4 shrink-0 text-success" />
          <div className="grid min-w-0 flex-1 gap-0.5">
            <div data-slot="toast-title" className="text-sm font-medium">
              Deployment complete
            </div>
            <div data-slot="toast-description" className="text-xs text-muted-foreground">
              Production build is live on all regions.
            </div>
          </div>
          <Button
            data-slot="toast-close"
            variant="ghost"
            size="icon-xs"
            aria-label="Dismiss notification"
          >
            <X />
          </Button>
        </div>
      </div>
    ),
    useCases: [
      {
        title: "Action confirmation toast",
        description: "Dispatch notifications from anywhere in the app using toastManager.add().",
        preview: () => <ToastActionExample />,
        code: `import { Button } from "@amenus/ui/components/button"
import { useToastManager } from "@amenus/ui/components/toast"

export function ArchiveButton() {
  const toast = useToastManager()

  return (
    <Button
      variant="outline"
      onClick={() =>
        toast.add({
          title: "Project archived",
          description: "Design tokens v2 was moved to the archive.",
        })
      }
    >
      Archive project
    </Button>
  )
}`,
      },
    ],
  },
}
