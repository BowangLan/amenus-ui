import { useState } from "react"
import { Checkbox } from "@amenus/ui/components/checkbox"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@amenus/ui/components/combobox"
import { Field, FieldDescription, FieldLabel } from "@amenus/ui/components/field"
import { Input } from "@amenus/ui/components/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from "@amenus/ui/components/input-group"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@amenus/ui/components/input-otp"
import { Label } from "@amenus/ui/components/label"
import { NativeSelect, NativeSelectOption } from "@amenus/ui/components/native-select"
import { RadioGroup, RadioGroupItem } from "@amenus/ui/components/radio-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@amenus/ui/components/select"
import { Slider } from "@amenus/ui/components/slider"
import { Switch } from "@amenus/ui/components/switch"
import { Textarea } from "@amenus/ui/components/textarea"

import type { ShowcaseItem } from "./showcase-card"

const FRAMEWORKS = ["Vite", "Next.js", "Astro", "Remix", "TanStack Start"]

function ComboboxDemo() {
  const [value, setValue] = useState<string | null>("Vite")
  return (
    <Combobox items={FRAMEWORKS} value={value} onValueChange={setValue}>
      <ComboboxInput placeholder="Select framework..." showClear />
      <ComboboxContent>
        <ComboboxEmpty>No framework found.</ComboboxEmpty>
        <ComboboxList>
          {(item: string) => (
            <ComboboxItem key={item} value={item}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}

function SliderDemo() {
  const [val, setVal] = useState([40])
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>Volume</span>
        <span className="tabular-nums">{val[0]}%</span>
      </div>
      <Slider
        value={val}
        onValueChange={(next) => setVal(Array.isArray(next) ? [...next] : [next])}
      />
    </div>
  )
}

export const formsItems: ShowcaseItem[] = [
  {
    id: "checkbox",
    title: "Checkbox",
    category: "forms",
    render: () => (
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Checkbox id="cb-terms" defaultChecked />
          <Label htmlFor="cb-terms">Accept terms and conditions</Label>
        </div>
        <div className="flex items-center gap-2">
          <Checkbox id="cb-updates" />
          <Label htmlFor="cb-updates">Receive release updates</Label>
        </div>
      </div>
    ),
  },
  {
    id: "combobox",
    title: "Combobox",
    category: "forms",
    render: () => <ComboboxDemo />,
  },
  {
    id: "field",
    title: "Field",
    category: "forms",
    render: () => (
      <Field>
        <FieldLabel htmlFor="field-username">Username</FieldLabel>
        <Input id="field-username" placeholder="amenus" />
        <FieldDescription>This is your public registry namespace.</FieldDescription>
      </Field>
    ),
  },
  {
    id: "input",
    title: "Input",
    category: "forms",
    render: () => (
      <div className="space-y-2">
        <Input type="email" placeholder="you@amenus.dev" />
        <Input disabled placeholder="Disabled input" />
      </div>
    ),
  },
  {
    id: "input-group",
    title: "Input Group",
    category: "forms",
    render: () => (
      <InputGroup>
        <InputGroupAddon>
          <InputGroupText>https://</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput placeholder="amenus.dev" />
        <InputGroupAddon align="inline-end">
          <InputGroupButton variant="secondary">Go</InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    ),
  },
  {
    id: "input-otp",
    title: "Input OTP",
    category: "forms",
    render: () => (
      <InputOTP maxLength={6} defaultValue="123456">
        <InputOTPGroup>
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
          <InputOTPSlot index={2} />
        </InputOTPGroup>
        <InputOTPSeparator />
        <InputOTPGroup>
          <InputOTPSlot index={3} />
          <InputOTPSlot index={4} />
          <InputOTPSlot index={5} />
        </InputOTPGroup>
      </InputOTP>
    ),
  },
  {
    id: "label",
    title: "Label",
    category: "forms",
    render: () => (
      <div className="space-y-2">
        <Label htmlFor="label-demo">Project name</Label>
        <Input id="label-demo" defaultValue="amenus-ui" />
      </div>
    ),
  },
  {
    id: "native-select",
    title: "Native Select",
    category: "forms",
    render: () => (
      <NativeSelect defaultValue="base-nova" aria-label="Style preset">
        <NativeSelectOption value="base-nova">Base Nova</NativeSelectOption>
        <NativeSelectOption value="base-vega">Base Vega</NativeSelectOption>
        <NativeSelectOption value="base-maia">Base Maia</NativeSelectOption>
      </NativeSelect>
    ),
  },
  {
    id: "radio-group",
    title: "Radio Group",
    category: "forms",
    render: () => (
      <RadioGroup defaultValue="comfortable">
        <div className="flex items-center gap-2">
          <RadioGroupItem value="compact" id="rg-compact" />
          <Label htmlFor="rg-compact">Compact</Label>
        </div>
        <div className="flex items-center gap-2">
          <RadioGroupItem value="comfortable" id="rg-comfortable" />
          <Label htmlFor="rg-comfortable">Comfortable</Label>
        </div>
      </RadioGroup>
    ),
  },
  {
    id: "select",
    title: "Select",
    category: "forms",
    render: () => (
      <Select defaultValue="apple">
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Pick a fruit" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
          <SelectItem value="banana">Banana</SelectItem>
          <SelectItem value="blueberry">Blueberry</SelectItem>
        </SelectContent>
      </Select>
    ),
  },
  {
    id: "slider",
    title: "Slider",
    category: "forms",
    render: () => <SliderDemo />,
  },
  {
    id: "switch",
    title: "Switch",
    category: "forms",
    render: () => (
      <div className="flex items-center gap-3">
        <Switch id="sw-airplane" defaultChecked />
        <Label htmlFor="sw-airplane">Auto-build registry</Label>
      </div>
    ),
  },
  {
    id: "textarea",
    title: "Textarea",
    category: "forms",
    render: () => <Textarea placeholder="Write a component description..." rows={3} />,
  },
]
