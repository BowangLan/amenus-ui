import { useState } from "react"
import { Button } from "@amenus/ui/components/button"
import { Card, CardContent } from "@amenus/ui/components/card"
import { Checkbox } from "@amenus/ui/components/checkbox"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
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
import { controlSizes, type FieldSize } from "@amenus/ui/lib/foundation"

import { PREVIEW_SURFACES, type ShowcaseItem } from "./showcase-card"

const FRAMEWORKS = ["Vite", "Next.js", "Astro", "Remix", "TanStack Start"]
const FIELD_SIZES = Object.keys(controlSizes) as FieldSize[]
const SELECT_STATES = ["Placeholder", "Selected", "Invalid", "Disabled"] as const

function FruitSelect({
  label,
  size,
  state = "Selected",
}: {
  label: string
  size?: FieldSize
  state?: (typeof SELECT_STATES)[number]
}) {
  return (
    <Select
      defaultValue={state === "Placeholder" || state === "Invalid" ? null : "Apple"}
      disabled={state === "Disabled"}
    >
      <SelectTrigger
        size={size}
        aria-label={label}
        aria-invalid={state === "Invalid" || undefined}
        className="w-full"
      >
        <SelectValue placeholder="Pick a fruit" />
      </SelectTrigger>
      <SelectContent>
        {["Apple", "Banana", "Blueberry"].map((fruit) => (
          <SelectItem key={fruit} value={fruit}>
            {fruit}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

function ComboboxDemo({ popupSearch = false }: { popupSearch?: boolean }) {
  const [value, setValue] = useState<string | null>("Vite")
  return (
    <Combobox items={FRAMEWORKS} value={value} onValueChange={setValue}>
      {popupSearch ? (
        <ComboboxTrigger aria-label="Framework" className="w-44">
          <ComboboxValue placeholder="Select framework" />
        </ComboboxTrigger>
      ) : (
        <ComboboxInput className="w-44" placeholder="Select framework..." showClear />
      )}
      <ComboboxContent>
        {popupSearch && (
          <ComboboxInput
            placeholder="Search frameworks"
            aria-label="Search frameworks"
            showTrigger={false}
          />
        )}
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
    variants: [
      { label: "Inline search", render: () => <ComboboxDemo /> },
      { label: "Search in popup", render: () => <ComboboxDemo popupSearch /> },
    ],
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
            {FIELD_SIZES.map((size) => (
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
            {FIELD_SIZES.map((size) => (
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
        label: "Settings card · lg",
        render: () => (
          <Card className="max-w-[640px]">
            <CardContent className="flex items-center justify-between gap-3">
              <div className="grid gap-0.5">
                <Label htmlFor="display-names">Display names</Label>
                <p className="text-xs text-muted-foreground">
                  Choose how names appear in the workspace.
                </p>
              </div>
              <Select defaultValue="Full name">
                <SelectTrigger id="display-names" size="lg" className="shrink-0">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Full name">Full name</SelectItem>
                  <SelectItem value="Username">Username</SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>
        ),
      },
      {
        label: "Sizes and surfaces",
        render: () => (
          <div className="@container">
            <div className="grid gap-4 @2xl:grid-cols-3">
              {Object.values(PREVIEW_SURFACES).map(({ label, className }) => (
                <fieldset
                  key={label}
                  className={`ui-content-frame grid min-w-0 grid-cols-[auto_1fr] gap-x-2 gap-y-3 rounded-lg p-4 ${className}`}
                >
                  <legend className="col-span-full float-start text-sm font-medium">{label}</legend>
                  {FIELD_SIZES.map((size) => (
                    <div key={size} className="col-span-full grid grid-cols-subgrid items-center">
                      <code className="text-xs text-muted-foreground">{size}</code>
                      <FruitSelect label={`Fruit (${label}, ${size})`} size={size} />
                    </div>
                  ))}
                </fieldset>
              ))}
            </div>
          </div>
        ),
      },
      {
        label: "States",
        render: () => (
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))] gap-4">
            {SELECT_STATES.map((state) => (
              <div key={state} className="grid gap-2">
                <span className="text-xs text-muted-foreground">{state}</span>
                <FruitSelect label={`Fruit (${state})`} state={state} />
              </div>
            ))}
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
