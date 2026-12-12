import { Alert, AlertDescription, AlertTitle } from "@amenus/ui/components/alert"
import { Button } from "@amenus/ui/components/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@amenus/ui/components/empty"
import { Progress, ProgressLabel, ProgressValue } from "@amenus/ui/components/progress"
import { Skeleton } from "@amenus/ui/components/skeleton"
import { Spinner } from "@amenus/ui/components/spinner"
import { toast } from "@amenus/ui/components/toast"

import type { ShowcaseItem } from "./showcase-card"

export const feedbackItems: ShowcaseItem[] = [
  {
    id: "alert",
    title: "Alert",
    category: "feedback",
    render: () => (
      <div className="space-y-2">
        <Alert>
          <AlertTitle>Heads up</AlertTitle>
          <AlertDescription>
            Components are imported into packages/ui before publishing.
          </AlertDescription>
        </Alert>
        <Alert variant="destructive">
          <AlertTitle>Build failed</AlertTitle>
          <AlertDescription>Check the typecheck output for details.</AlertDescription>
        </Alert>
      </div>
    ),
  },
  {
    id: "empty",
    title: "Empty",
    category: "feedback",
    render: () => (
      <Empty className="border p-5">
        <EmptyHeader>
          <EmptyTitle>No components matched</EmptyTitle>
          <EmptyDescription>Try a different search keyword or reset filters.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button size="sm" variant="outline">
            Reset filter
          </Button>
        </EmptyContent>
      </Empty>
    ),
  },
  {
    id: "progress",
    title: "Progress",
    category: "feedback",
    render: () => (
      <Progress value={68}>
        <ProgressLabel>Registry import</ProgressLabel>
        <ProgressValue />
      </Progress>
    ),
  },
  {
    id: "skeleton",
    title: "Skeleton",
    category: "feedback",
    render: () => (
      <div className="flex items-center gap-3">
        <Skeleton className="size-10 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-3.5 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      </div>
    ),
  },
  {
    id: "spinner",
    title: "Spinner",
    category: "feedback",
    render: () => (
      <div className="flex items-center gap-4">
        <Spinner />
        <Button disabled size="sm">
          <Spinner />
          Building...
        </Button>
      </div>
    ),
  },
  {
    id: "toast",
    title: "Toast",
    category: "feedback",
    render: () => (
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={() =>
            toast.add({
              title: "Registry updated",
              description: "All 63 base-nova components are ready to preview.",
              type: "success",
            })
          }
        >
          Show success toast
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() =>
            toast.add({
              title: "Warning",
              description: "Remember to update docs/roadmap.md.",
              type: "warning",
            })
          }
        >
          Show warning
        </Button>
      </div>
    ),
  },
]
