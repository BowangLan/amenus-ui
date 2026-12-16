"use client"

import { useId, useState } from "react"
import { CalendarDays, Check } from "@amenus/ui/lib/icons"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@amenus/ui/components/card"
import { Alert, AlertDescription, AlertTitle } from "@amenus/ui/components/alert"
import { PickerButton, Button } from "@amenus/ui/components/button"
import { Field, FieldError, FieldLabel } from "@amenus/ui/components/field"
import { Input } from "@amenus/ui/components/input"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@amenus/ui/components/input-group"
import { Popover, PopoverContent, PopoverTrigger } from "@amenus/ui/components/popover"
import { Calendar } from "@amenus/ui/components/calendar"

const dollars = new Intl.NumberFormat("en-US")
const day = new Intl.DateTimeFormat("en-US", { dateStyle: "medium" })

function parseAmount(value: string) {
  const input = value.trim().replace(/^\$\s*/, "")
  if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(input)) return
  const [whole, cents] = input.replaceAll(",", "").split(".")
  const amount = BigInt(whole!)
  if (amount >= 1) return dollars.format(amount) + (cents ? "." + cents.padEnd(2, "0") : "")
}

export default function SavingsGoal() {
  const id = useId()
  const [today] = useState(() => new Date())
  const [open, setOpen] = useState(false)
  const [name, setName] = useState("")
  const [amount, setAmount] = useState("")
  const [date, setDate] = useState<Date>()
  const [status, setStatus] = useState<"editing" | "invalid" | "created">("editing")

  const target = parseAmount(amount)
  const submitted = status === "invalid"
  const invalidName = submitted && !name.trim()
  const invalidAmount = submitted && !target
  const missingDate = submitted && !date

  function reset() {
    setName("")
    setAmount("")
    setDate(undefined)
    setStatus("editing")
  }

  if (status === "created" && target && date) {
    return (
      <Card>
        <CardContent className="grid gap-(--ui-space-section)">
          <Alert intent="success">
            <Check />
            <AlertTitle>Goal created</AlertTitle>
            <AlertDescription>
              {name.trim()} · ${target} by {day.format(date)}
            </AlertDescription>
          </Alert>
          <Button variant="outline" onClick={reset}>
            Create another
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Set a new milestone</CardTitle>
        <CardDescription>Choose an amount and a target date.</CardDescription>
      </CardHeader>
      <CardContent className="@container">
        <form
          className="grid gap-(--ui-space-section)"
          noValidate
          onReset={reset}
          onSubmit={(event) => {
            event.preventDefault()
            const field = !name.trim() ? "name" : !target ? "amount" : !date ? "date" : null
            if (field) {
              setStatus("invalid")
              event.currentTarget.querySelector<HTMLElement>(`[name="${field}"]`)?.focus()
              return
            }
            setStatus("created")
          }}
        >
          <Field>
            <FieldLabel htmlFor={id + "-name"}>Goal name</FieldLabel>
            <Input
              id={id + "-name"}
              name="name"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              aria-invalid={invalidName}
              aria-describedby={invalidName ? id + "-name-error" : undefined}
              placeholder="Home deposit"
            />
            <FieldError id={id + "-name-error"}>{invalidName && "Name your goal."}</FieldError>
          </Field>
          <div className="grid gap-(--ui-space-section) @min-[18rem]:grid-cols-[1fr_minmax(10rem,1fr)] @min-[18rem]:gap-(--ui-space-group)">
            <Field>
              <FieldLabel htmlFor={id + "-amount"}>Target amount</FieldLabel>
              <InputGroup>
                <InputGroupAddon>$</InputGroupAddon>
                <InputGroupInput
                  id={id + "-amount"}
                  name="amount"
                  inputMode="decimal"
                  required
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  onFocus={() => {
                    if (target) setAmount(target.replaceAll(",", ""))
                  }}
                  onBlur={() => {
                    if (target) setAmount(target)
                  }}
                  aria-invalid={invalidAmount}
                  aria-describedby={invalidAmount ? id + "-amount-error" : undefined}
                  placeholder="15,000"
                />
              </InputGroup>
              <FieldError id={id + "-amount-error"}>
                {invalidAmount && "Enter at least $1, with up to two decimal places."}
              </FieldError>
            </Field>
            <Field>
              <FieldLabel htmlFor={id + "-date"}>Target date</FieldLabel>
              <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger
                  id={id + "-date"}
                  name="date"
                  aria-invalid={missingDate}
                  aria-describedby={missingDate ? id + "-date-error" : undefined}
                  aria-label={date ? "Target date, " + day.format(date) : "Target date"}
                  render={<PickerButton placeholder={date ? undefined : "Pick date"} />}
                >
                  <CalendarDays />
                  {date && day.format(date)}
                </PopoverTrigger>
                <PopoverContent align="end" flush aria-label="Target date">
                  <Calendar
                    mode="single"
                    required
                    defaultMonth={date}
                    startMonth={today}
                    selected={date}
                    onSelect={(value) => {
                      setDate(value)
                      setOpen(false)
                    }}
                    disabled={{ before: today }}
                  />
                </PopoverContent>
              </Popover>
              <FieldError id={id + "-date-error"}>
                {missingDate && "Pick a target date."}
              </FieldError>
            </Field>
          </div>
          <div className="flex gap-(--ui-space-inline)">
            <Button variant="outline" type="reset">
              Reset
            </Button>
            <Button type="submit" className="flex-1">
              Create goal
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
