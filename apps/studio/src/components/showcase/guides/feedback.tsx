import { useState } from "react"
import { FolderOpen, Info, Plus, TriangleAlert } from "@amenus/ui/lib/icons"
import { Alert, AlertDescription, AlertTitle } from "@amenus/ui/components/alert"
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
