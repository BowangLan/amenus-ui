"use client"

import { useId, useRef, useState } from "react"
import { CircleCheck, RotateCcw } from "@amenus/ui/lib/icons"
import { CardContent, CardStatus, Card, CardTitle } from "@amenus/ui/components/card"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleHeading,
} from "@amenus/ui/components/collapsible"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@amenus/ui/components/alert-dialog"
import { Button } from "@amenus/ui/components/button"
import { ItemTaskLabel, Item } from "@amenus/ui/components/item"
import { Checkbox } from "@amenus/ui/components/checkbox"
import { Progress } from "@amenus/ui/components/progress"

const tasks = [
  "Connect domain",
  "Upload brand assets",
  "Review mobile layout",
  "Publish release notes",
]

export default function LaunchChecklist() {
  const prefix = useId()
  const heading = useRef<HTMLButtonElement>(null)
  const [done, setDone] = useState(tasks.slice(0, 2))
  const [reset, setReset] = useState(false)
  const complete = done.length === tasks.length

  return (
    <Card variant="list">
      <Collapsible defaultOpen>
        <CardTitle>
          <h2>
            <CollapsibleHeading ref={heading}>Launch checklist</CollapsibleHeading>
          </h2>
        </CardTitle>
        <CollapsibleContent>
          {tasks.map((task, index) => (
            <Item
              interactive
              size="compact"
              key={task}
              render={<label htmlFor={prefix + index} aria-label={task} />}
            >
              <Checkbox
                id={prefix + index}
                checked={done.includes(task)}
                onCheckedChange={(checked) =>
                  setDone(checked ? [...done, task] : done.filter((t) => t !== task))
                }
              />
              <ItemTaskLabel>{task}</ItemTaskLabel>
            </Item>
          ))}
        </CollapsibleContent>
      </Collapsible>
      <CardContent className="grid gap-(--ui-space-inline)">
        <Progress
          aria-label="Launch progress"
          value={(100 * done.length) / tasks.length}
          highlightComplete
        />
        <div className="flex items-center justify-between gap-(--ui-space-inline)">
          <CardStatus success={complete}>
            {complete ? (
              <>
                <CircleCheck aria-hidden="true" />
                Ready to launch
              </>
            ) : (
              `${done.length} of ${tasks.length} tasks complete`
            )}
          </CardStatus>
          <AlertDialog open={reset} onOpenChange={setReset}>
            <AlertDialogTrigger
              disabled={done.length === 0}
              render={<Button variant="ghost" size="sm" aria-label="Reset checklist" />}
            >
              <RotateCcw data-icon="inline-start" />
              Reset
            </AlertDialogTrigger>
            <AlertDialogContent size="sm" finalFocus={done.length === 0 ? heading : true}>
              <AlertDialogHeader>
                <AlertDialogTitle>Reset launch checklist?</AlertDialogTitle>
                <AlertDialogDescription>
                  All tasks will be marked incomplete.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  intent="danger"
                  onClick={() => {
                    setDone([])
                    setReset(false)
                  }}
                >
                  Reset checklist
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </CardContent>
    </Card>
  )
}
