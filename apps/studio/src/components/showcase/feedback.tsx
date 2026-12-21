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
import { toast } from "@amenus/ui/components/toast"

import { Folder, Info, Plus } from "@amenus/ui/lib/icons"
import { controlSizes, intents } from "@amenus/ui/system/recipes/hooks"
import { PreviewCell, PreviewGrid, PreviewOptions } from "./preview-matrix"
import type { ShowcaseItem } from "./showcase-card"

const alertIntents = ["inherited", ...(Object.keys(intents) as (keyof typeof intents)[])] as const
const spinnerSizes = { small: "size-3", medium: "size-4", large: "size-6" }

function AlertMatrix() {
  return (
    <PreviewOptions label="Content" options={["Title + description", "Title", "Description"]}>
      {(content) => (
        <PreviewOptions label="Action" options={["None", "With action"]}>
          {(action) => (
            <PreviewGrid>
              {(["default", "destructive"] as const).flatMap((variant) =>
                alertIntents.map((intent) => {
                  const label = `${variant} · ${intent}`
                  return (
                    <PreviewCell key={label} label={label}>
                      <div className="grid gap-3">
                        {[false, true].map((icon) => (
                          <Alert
                            key={String(icon)}
                            variant={variant}
                            intent={intent === "inherited" ? undefined : intent}
                          >
                            {icon && <Info />}
                            {content !== "Description" && <AlertTitle>Review access</AlertTitle>}
                            {content !== "Title" && (
                              <AlertDescription>Your permissions have changed.</AlertDescription>
                            )}
                            {action === "With action" && (
                              <AlertAction>
                                <Button
                                  size="xs"
                                  variant="outline"
                                  onClick={() =>
                                    toast.add({
                                      title: "Access",
                                      description: "You can view and comment.",
                                    })
                                  }
                                >
                                  Details
                                </Button>
                              </AlertAction>
                            )}
                          </Alert>
                        ))}
                      </div>
                    </PreviewCell>
                  )
                }),
              )}
            </PreviewGrid>
          )}
        </PreviewOptions>
      )}
    </PreviewOptions>
  )
}

function EmptyMatrix() {
  return (
    <PreviewOptions label="Content" options={["Title + description", "Title", "Description"]}>
      {(content) => (
        <PreviewOptions label="Action" options={["None", "Text", "Icon + text", "Icon"]}>
          {(action) => (
            <PreviewGrid>
              {[false, true].flatMap((compact) =>
                (["none", "default", "icon"] as const).map((media) => {
                  const label = `${compact ? "Compact" : "Default"} · ${media} media`
                  return (
                    <PreviewCell key={label} label={label}>
                      <Empty compact={compact} className="border">
                        <EmptyHeader>
                          {media !== "none" && (
                            <EmptyMedia variant={media}>
                              <Folder />
                            </EmptyMedia>
                          )}
                          {content !== "Description" && <EmptyTitle>No files</EmptyTitle>}
                          {content !== "Title" && (
                            <EmptyDescription>Add a file to this folder.</EmptyDescription>
                          )}
                        </EmptyHeader>
                        {action !== "None" && (
                          <EmptyContent>
                            <Button
                              size="sm"
                              iconOnly={action === "Icon"}
                              aria-label="Add file"
                              onClick={() => toast.add({ title: "File added", type: "success" })}
                            >
                              {action !== "Text" && <Plus />}
                              {action !== "Icon" && "Add file"}
                            </Button>
                          </EmptyContent>
                        )}
                      </Empty>
                    </PreviewCell>
                  )
                }),
              )}
            </PreviewGrid>
          )}
        </PreviewOptions>
      )}
    </PreviewOptions>
  )
}

function SegmentMapMatrix() {
  return (
    <PreviewGrid>
      {(["discrete", "intensity", "spaced"] as const).map((variant) => (
        <PreviewCell key={variant} label={variant}>
          {variant === "spaced" ? (
            <SegmentMap
              variant={variant}
              values={[1, 1, 1, 0, 0]}
              aria-label="3 of 5 slots occupied"
            />
          ) : (
            <SegmentMap
              variant={variant}
              values={[1, 1, 0.5, 0, 0, 1, 1, 0, 0.75, 1, 1, 1, 1, 0.25, 0, 1]}
              aria-label="9 complete, 3 partial and 4 missing pieces"
              segmentTitle={(value, index) => `Piece ${index + 1} · ${100 * value}%`}
            />
          )}
        </PreviewCell>
      ))}
    </PreviewGrid>
  )
}

function ProgressMatrix() {
  return (
    <PreviewOptions label="Content" options={["Label + value", "Label", "Value", "Track only"]}>
      {(content) => (
        <PreviewGrid min="13rem">
          {[false, true].flatMap((highlightComplete) =>
            [null, 0, 45, 100].map((value) => {
              const label = `${highlightComplete ? "Highlight" : "Default"} · ${value === null ? "Indeterminate" : value + "%"}`
              return (
                <PreviewCell key={label} label={label}>
                  <Progress aria-label="Upload" value={value} highlightComplete={highlightComplete}>
                    {(content === "Label" || content === "Label + value") && (
                      <ProgressLabel>Upload</ProgressLabel>
                    )}
                    {(content === "Value" || content === "Label + value") && <ProgressValue />}
                  </Progress>
                </PreviewCell>
              )
            }),
          )}
        </PreviewGrid>
      )}
    </PreviewOptions>
  )
}

function SkeletonMatrix() {
  return (
    <PreviewGrid min="12rem">
      {(["default", "value"] as const).map((variant) => (
        <PreviewCell key={variant} label={variant}>
          <div className="grid gap-4" role="status" aria-label="Loading files">
            <Skeleton
              variant={variant}
              className={variant === "default" ? "h-4 w-3/4" : undefined}
            />
            <div className="flex items-center gap-2 text-sm">
              <Folder className="size-4" />
              Files
              <Skeleton
                variant={variant}
                className={variant === "default" ? "h-4 flex-1" : undefined}
              />
            </div>
          </div>
        </PreviewCell>
      ))}
    </PreviewGrid>
  )
}

function SpinnerMatrix() {
  return (
    <PreviewGrid min="12rem">
      {Object.entries(spinnerSizes).map(([label, className]) => (
        <PreviewCell key={label} label={label}>
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <Spinner className={className} />
            <span className="inline-flex items-center gap-2">
              <Spinner className={className} />
              Loading
            </span>
          </div>
        </PreviewCell>
      ))}
      {(Object.keys(controlSizes) as (keyof typeof controlSizes)[]).map((size) => (
        <PreviewCell key={size} label={`Button · ${size}`}>
          <div className="flex flex-wrap items-center gap-3">
            <Button disabled size={size}>
              <Spinner />
              Loading
            </Button>
            <Button disabled size={size}>
              Loading
              <Spinner />
            </Button>
            <Button disabled iconOnly size={size} aria-label="Loading">
              <Spinner />
            </Button>
          </div>
        </PreviewCell>
      ))}
    </PreviewGrid>
  )
}

const toastMessages = {
  default: ["File moved", "The file is in your archive."],
  success: ["Upload complete", "Your file is ready."],
  info: ["Update available", "A new version is ready."],
  warning: ["Storage nearly full", "You have 2 GB left."],
  error: ["Upload failed", "Please check your connection."],
  loading: ["Uploading", "Preparing your file."],
}

function ToastMatrix() {
  return (
    <PreviewOptions label="Content" options={["Title + description", "Title", "Description"]}>
      {(content) => (
        <PreviewGrid min="12rem">
          {Object.entries(toastMessages).map(([type, [title, description]]) => (
            <PreviewCell key={type} label={type}>
              <div className="flex flex-wrap gap-2">
                {[false, true].map((action) => (
                  <Button
                    key={String(action)}
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      const id = toast.add({
                        type: type === "default" ? undefined : type,
                        title: content === "Description" ? undefined : title,
                        description: content === "Title" ? undefined : description,
                        actionProps: action
                          ? { children: "Got it", onClick: () => toast.close(id) }
                          : undefined,
                      })
                    }}
                  >
                    {action ? "With action" : "Show"}
                  </Button>
                ))}
              </div>
            </PreviewCell>
          ))}
        </PreviewGrid>
      )}
    </PreviewOptions>
  )
}

export const feedbackItems: ShowcaseItem[] = [
  {
    id: "alert",
    combinations: () => <AlertMatrix />,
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
    combinations: () => <EmptyMatrix />,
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
              <EmptyMedia variant="icon">
                <Folder />
              </EmptyMedia>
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
    id: "segment-map",
    title: "Segment Map",
    category: "feedback",
    combinations: SegmentMapMatrix,
    render: SegmentMapMatrix,
  },
  {
    id: "progress",
    combinations: () => <ProgressMatrix />,
    title: "Progress",
    category: "feedback",
    variants: [
      {
        label: "Values",
        render: () => (
          <div className="space-y-4">
            <Progress value={64} inset aria-label="Download">
              <ProgressValue />
            </Progress>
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
    combinations: () => <SkeletonMatrix />,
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
    combinations: () => <SpinnerMatrix />,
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
    combinations: () => <ToastMatrix />,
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
