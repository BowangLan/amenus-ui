"use client"

import { useId, useRef, useState } from "react"
import { ArrowRight, Building2, CircleCheck, UserRound, UsersRound } from "@amenus/ui/lib/icons"
import {
  CardDescription,
  CardResult,
  Card,
  CardContent,
  CardTitle,
} from "@amenus/ui/components/card"
import { Button } from "@amenus/ui/components/button"
import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoiceDescription,
  QuestionnaireChoices,
  QuestionnaireDescription,
  QuestionnaireItem,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from "@amenus/ui/components/questionnaire"

const layouts = [
  { name: "Personal", icon: UserRound, description: "Private notes and tasks" },
  { name: "Team", icon: UsersRound, description: "Shared project boards" },
  { name: "Company", icon: Building2, description: "Spaces by department" },
] as const

export default function WorkspaceSetup() {
  const [selected, setSelected] = useState<(typeof layouts)[number]>(layouts[0])
  const [confirmed, setConfirmed] = useState(false)
  const summaryId = useId()
  const form = useRef<HTMLFormElement>(null)
  const change = useRef<HTMLButtonElement>(null)

  return (
    <Card>
      <CardContent>
        {confirmed ? (
          <CardResult>
            <CircleCheck aria-hidden="true" />
            <div id={summaryId} className="grid gap-(--ui-space-detail)">
              <CardTitle>{selected.name} workspace selected</CardTitle>
              <CardDescription>{selected.description}</CardDescription>
            </div>
            <Button
              ref={change}
              aria-describedby={summaryId}
              variant="outline"
              onClick={() => {
                setConfirmed(false)
                requestAnimationFrame(() =>
                  form.current?.querySelector<HTMLInputElement>("input:checked")?.focus(),
                )
              }}
            >
              Change workspace
            </Button>
          </CardResult>
        ) : (
          <Questionnaire
            ref={form}
            onSubmit={(event) => {
              event.preventDefault()
              setConfirmed(true)
              requestAnimationFrame(() => change.current?.focus())
            }}
          >
            <QuestionnaireItem name="workspace" required>
              <QuestionnaireTitle>Who’s this workspace for?</QuestionnaireTitle>
              <QuestionnaireDescription>Choose a starting layout.</QuestionnaireDescription>
              <QuestionnaireChoices>
                {layouts.map((layout) => (
                  <QuestionnaireChoice
                    key={layout.name}
                    value={layout.name}
                    checked={selected === layout}
                    onChange={() => setSelected(layout)}
                    icon={<layout.icon />}
                  >
                    {layout.name}
                    <QuestionnaireChoiceDescription>
                      {layout.description}
                    </QuestionnaireChoiceDescription>
                  </QuestionnaireChoice>
                ))}
              </QuestionnaireChoices>
            </QuestionnaireItem>
            <QuestionnaireActions className="grid-cols-1">
              <QuestionnaireSubmit size="lg" className="col-start-1 w-full">
                Continue <ArrowRight aria-hidden="true" className="rtl:rotate-180" />
              </QuestionnaireSubmit>
            </QuestionnaireActions>
          </Questionnaire>
        )}
      </CardContent>
    </Card>
  )
}
