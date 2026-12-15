import { useState } from "react"
import { Button } from "@amenus/ui/components/button"
import { Checkbox } from "@amenus/ui/components/checkbox"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@amenus/ui/components/combobox"
import { Field, FieldDescription, FieldError, FieldLabel } from "@amenus/ui/components/field"
import { Input } from "@amenus/ui/components/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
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
  const [single, setSingle] = useState([40])
  const [range, setRange] = useState([25, 75])
  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Single</span>
          <span className="tabular-nums">{single[0]}%</span>
        </div>
        <Slider
          value={single}
          onValueChange={(next) => setSingle(Array.isArray(next) ? [...next] : [next])}
        />
      </div>
      <div className="space-y-2">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Range</span>
          <span className="tabular-nums">
            {range[0]} – {range[1]}
          </span>
        </div>
        <Slider
          value={range}
          onValueChange={(next) => setRange(Array.isArray(next) ? [...next] : [next])}
        />
      </div>
      <div className="space-y-2">
        <span className="text-xs text-muted-foreground">Disabled</span>
        <Slider defaultValue={[60]} disabled />
      </div>
    </div>
  )
}

export const formsItems: ShowcaseItem[] = [
  {
    id: "checkbox",
    title: "Checkbox",
    category: "forms",
    variants: [
      {
        label: "States",
        render: () => (
          <div className="flex flex-wrap items-center gap-6">
            <div className="flex items-center gap-2">
              <Checkbox id="cb-unchecked" />
              <Label htmlFor="cb-unchecked">Unchecked</Label>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox id="cb-checked" defaultChecked />
              <Label htmlFor="cb-checked">Checked</Label>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox id="cb-disabled" disabled />
              <Label htmlFor="cb-disabled">Disabled</Label>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox id="cb-disabled-checked" disabled defaultChecked />
              <Label htmlFor="cb-disabled-checked">Disabled checked</Label>
            </div>
          </div>
        ),
      },
    ],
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
    variants: [
      {
        label: "Vertical",
        render: () => (
          <Field orientation="vertical">
            <FieldLabel htmlFor="field-v">Username</FieldLabel>
            <Input id="field-v" placeholder="amenus" />
            <FieldDescription>Public display handle.</FieldDescription>
          </Field>
        ),
      },
      {
        label: "Horizontal",
        render: () => (
          <Field orientation="horizontal">
            <FieldLabel htmlFor="field-h">Notifications</FieldLabel>
            <Switch id="field-h" defaultChecked />
          </Field>
        ),
      },
      {
        label: "Invalid",
        render: () => (
          <Field data-invalid="true">
            <FieldLabel htmlFor="field-err">Email</FieldLabel>
            <Input id="field-err" aria-invalid="true" defaultValue="invalid-email" />
            <FieldError>Enter a valid email address.</FieldError>
          </Field>
        ),
      },
    ],
  },
  {
    id: "input",
    title: "Input",
    category: "forms",
    variants: [
      {
        label: "States",
        render: () => (
          <div className="grid gap-3 sm:grid-cols-2">
            <Input placeholder="Default input" />
            <Input defaultValue="Filled value" />
            <Input aria-invalid="true" defaultValue="Invalid input" />
            <Input disabled placeholder="Disabled input" />
          </div>
        ),
      },
      {
        label: "File",
        render: () => <Input type="file" />,
      },
      {
        label: "Matching action sizes",
        render: () => (
          <div className="grid gap-3">
            {(["xs", "sm", "default", "lg"] as const).map((size) => (
              <div key={size} className="flex items-center gap-2">
                <Input
                  size={size}
                  aria-label={`Invite email (${size})`}
                  placeholder="Email address"
                />
                <Button size={size}>Invite</Button>
              </div>
            ))}
          </div>
        ),
      },
      {
        label: "Grouped fields and pickers",
        render: () => (
          <div className="grid gap-3">
            {(["xs", "sm", "default", "lg"] as const).map((size) => (
              <div key={size} className="flex flex-wrap items-center gap-2">
                <InputGroup size={size} className="min-w-32 flex-1">
                  <InputGroupAddon>@</InputGroupAddon>
                  <InputGroupInput aria-label={`Username (${size})`} placeholder="Username" />
                </InputGroup>
                <NativeSelect size={size} aria-label={`Team (${size})`}>
                  <NativeSelectOption>Design</NativeSelectOption>
                  <NativeSelectOption>Support</NativeSelectOption>
                </NativeSelect>
                <Select defaultValue="editor">
                  <SelectTrigger size={size} aria-label={`Access (${size})`}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="editor">Editor</SelectItem>
                    <SelectItem value="viewer">Viewer</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            ))}
          </div>
        ),
      },
    ],
  },
  {
    id: "input-group",
    title: "Input Group",
    category: "forms",
    variants: [
      {
        label: "Inline addons",
        render: () => (
          <InputGroup>
            <InputGroupAddon>
              <InputGroupText>https://</InputGroupText>
            </InputGroupAddon>
            <InputGroupInput placeholder="amenus.dev" />
            <InputGroupAddon align="inline-end">
              <InputGroupButton variant="secondary" size="xs">
                Go
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        ),
      },
      {
        label: "With textarea",
        render: () => (
          <InputGroup>
            <InputGroupTextarea placeholder="Write a message..." rows={2} />
            <InputGroupAddon align="block-end" className="justify-end">
              <InputGroupButton variant="default" size="xs">
                Send
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        ),
      },
    ],
  },
  {
    id: "input-otp",
    title: "Input OTP",
    category: "forms",
    variants: [
      {
        label: "6-digit with separator",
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
        label: "4-digit",
        render: () => (
          <InputOTP maxLength={4}>
            <InputOTPGroup>
              <InputOTPSlot index={0} />
              <InputOTPSlot index={1} />
              <InputOTPSlot index={2} />
              <InputOTPSlot index={3} />
            </InputOTPGroup>
          </InputOTP>
        ),
      },
    ],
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
    variants: [
      {
        label: "States",
        render: () => (
          <div className="flex flex-wrap gap-3">
            <NativeSelect defaultValue="base-nova" aria-label="Style preset">
              <NativeSelectOption value="base-nova">Base Nova</NativeSelectOption>
              <NativeSelectOption value="base-vega">Base Vega</NativeSelectOption>
              <NativeSelectOption value="base-maia">Base Maia</NativeSelectOption>
            </NativeSelect>
            <NativeSelect disabled defaultValue="base-nova" aria-label="Disabled preset">
              <NativeSelectOption value="base-nova">Disabled</NativeSelectOption>
            </NativeSelect>
          </div>
        ),
      },
    ],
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
        <div className="flex items-center gap-2">
          <RadioGroupItem value="disabled" id="rg-disabled" disabled />
          <Label htmlFor="rg-disabled">Disabled</Label>
        </div>
      </RadioGroup>
    ),
  },
  {
    id: "select",
    title: "Select",
    category: "forms",
    variants: [
      {
        label: "States",
        render: () => (
          <div className="flex flex-wrap gap-3">
            <Select defaultValue="apple">
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Pick a fruit" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="apple">Apple</SelectItem>
                <SelectItem value="banana">Banana</SelectItem>
                <SelectItem value="blueberry">Blueberry</SelectItem>
              </SelectContent>
            </Select>
            <Select disabled defaultValue="apple">
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Disabled" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="apple">Disabled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        ),
      },
    ],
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
    variants: [
      {
        label: "States",
        render: () => (
          <div className="flex flex-wrap items-center gap-6">
            <div className="flex items-center gap-2">
              <Switch id="sw-off" />
              <Label htmlFor="sw-off">Off</Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch id="sw-on" defaultChecked />
              <Label htmlFor="sw-on">On</Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch id="sw-disabled" disabled />
              <Label htmlFor="sw-disabled">Disabled</Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch id="sw-disabled-on" disabled defaultChecked />
              <Label htmlFor="sw-disabled-on">Disabled on</Label>
            </div>
          </div>
        ),
      },
    ],
  },
  {
    id: "textarea",
    title: "Textarea",
    category: "forms",
    variants: [
      {
        label: "States",
        render: () => (
          <div className="grid gap-3 sm:grid-cols-2">
            <Textarea placeholder="Default textarea..." rows={3} />
            <Textarea aria-invalid="true" defaultValue="Invalid textarea content" rows={3} />
            <Textarea disabled placeholder="Disabled textarea" rows={3} />
          </div>
        ),
      },
    ],
  },
]
