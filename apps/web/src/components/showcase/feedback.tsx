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
import { toast } from "@amenus/ui/components/toast"

import type { ShowcaseItem } from "./showcase-card"

export const feedbackItems: ShowcaseItem[] = [
  {
    id: "alert",
    title: "Alert",
    category: "feedback",
    variants: [
      {
        label: "Default",
        render: () => (
          <Alert>
            <AlertTitle>Heads up</AlertTitle>
            <AlertDescription>You can add components to your app using the CLI.</AlertDescription>
          </Alert>
        ),
      },
      {
        label: "Destructive",
        render: () => (
          <Alert variant="destructive">
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>Your session has expired. Please log in again.</AlertDescription>
          </Alert>
        ),
      },
    ],
  },
  {
    id: "empty",
    title: "Empty",
    category: "feedback",
    variants: [
      {
        label: "Default",
        render: () => (
          <Empty className="border p-6">
            <EmptyHeader>
              <EmptyTitle>No items found</EmptyTitle>
              <EmptyDescription>Try a different keyword or reset filters.</EmptyDescription>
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
        label: "With icon media",
        render: () => (
          <Empty className="border p-6">
            <EmptyHeader>
              <EmptyMedia variant="icon">∅</EmptyMedia>
              <EmptyTitle>No projects yet</EmptyTitle>
              <EmptyDescription>Create your first project to get started.</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button size="sm">New project</Button>
            </EmptyContent>
          </Empty>
        ),
      },
    ],
  },
  {
    id: "progress",
    title: "Progress",
    category: "feedback",
    variants: [
      {
        label: "Values",
        render: () => (
          <div className="space-y-4">
            <Progress value={25}>
              <ProgressLabel>Uploading</ProgressLabel>
              <ProgressValue />
            </Progress>
            <Progress value={68}>
              <ProgressLabel>Processing</ProgressLabel>
              <ProgressValue />
            </Progress>
            <Progress value={100}>
              <ProgressLabel>Complete</ProgressLabel>
              <ProgressValue />
            </Progress>
          </div>
        ),
      },
    ],
  },
  {
    id: "skeleton",
    title: "Skeleton",
    category: "feedback",
    variants: [
      {
        label: "Card & list",
        render: () => (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Skeleton className="size-10 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3.5 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
            <Skeleton className="h-24 w-full rounded-lg" />
          </div>
        ),
      },
    ],
  },
  {
    id: "spinner",
    title: "Spinner",
    category: "feedback",
    variants: [
      {
        label: "Sizes & inline",
        render: () => (
          <div className="flex flex-wrap items-center gap-4">
            <Spinner className="size-3" />
            <Spinner className="size-4" />
            <Spinner className="size-6" />
            <Button disabled size="sm">
              <Spinner />
              Loading...
            </Button>
          </div>
        ),
      },
    ],
  },
  {
    id: "toast",
    title: "Toast",
    category: "feedback",
    variants: [
      {
        label: "Types",
        render: () => (
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                toast.add({
                  title: "Saved",
                  description: "Your changes have been saved.",
                })
              }
            >
              Default
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                toast.add({
                  title: "Success",
                  description: "Component updated cleanly.",
                  type: "success",
                })
              }
            >
              Success
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                toast.add({
                  title: "Info",
                  description: "New update available.",
                  type: "info",
                })
              }
            >
              Info
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                toast.add({
                  title: "Warning",
                  description: "Check unsaved changes.",
                  type: "warning",
                })
              }
            >
              Warning
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                toast.add({
                  title: "Error",
                  description: "Something went wrong.",
                  type: "error",
                })
              }
            >
              Error
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                toast.add({
                  title: "Loading",
                  description: "Building bundle...",
                  type: "loading",
                })
              }
            >
              Loading
            </Button>
          </div>
        ),
      },
    ],
  },
]
