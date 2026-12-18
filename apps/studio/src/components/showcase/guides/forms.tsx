import { useState } from "react"
import { Mail, Search, TriangleAlert } from "@amenus/ui/lib/icons"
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
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@amenus/ui/components/field"
import { Input } from "@amenus/ui/components/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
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

import type { ComponentGuide } from "./types"

function CheckboxConsentExample() {
  const [agreed, setAgreed] = useState(true)
  return (
    <div className="flex items-start gap-2.5 text-sm">
      <Checkbox
        id="uc-digest-consent"
        checked={agreed}
        onCheckedChange={setAgreed}
        className="mt-0.5"
      />
      <Label htmlFor="uc-digest-consent" className="grid cursor-(--ui-cursor) gap-0.5 font-normal">
        <span className="font-medium">Send weekly release digests</span>
        <span className="text-xs text-muted-foreground">
          Summary of component updates and breaking token changes.
        </span>
      </Label>
    </div>
  )
}

const FRAMEWORKS = ["Next.js", "Vite", "Astro", "Remix", "TanStack Start"]

function ComboboxFrameworkExample() {
  const [value, setValue] = useState<string | null>("Vite")
  return (
    <div className="w-full max-w-xs">
      <Combobox items={FRAMEWORKS} value={value} onValueChange={setValue}>
        <ComboboxInput placeholder="Select framework…" />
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
    </div>
  )
}

function InputValidationExample() {
  const [email, setEmail] = useState("alex@company.com")
  const invalid = email.length > 0 && !email.includes("@")
  return (
    <form
      className="grid w-full max-w-sm gap-3"
      onSubmit={(e) => {
        e.preventDefault()
      }}
    >
      <Field data-invalid={invalid || undefined}>
        <FieldLabel htmlFor="uc-invite-email">Work email</FieldLabel>
        <div className="flex gap-2">
          <Input
            id="uc-invite-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={invalid || undefined}
            placeholder="name@company.com"
          />
          <Button type="submit" disabled={invalid || !email}>
            Invite
          </Button>
        </div>
        {invalid ? (
          <FieldError>Enter a valid email address.</FieldError>
        ) : (
          <FieldDescription>Teammates receive a one-click workspace invite.</FieldDescription>
        )}
      </Field>
    </form>
  )
}

function InputOtpExample() {
  const [code, setCode] = useState("482910")
  return (
    <div className="grid gap-2">
      <InputOTP maxLength={6} value={code} onChange={setCode}>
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
      <p className="text-xs text-muted-foreground">Entered code: {code || "—"}</p>
    </div>
  )
}

function RadioPlanExample() {
  const [plan, setPlan] = useState("pro")
  return (
    <RadioGroup value={plan} onValueChange={setPlan} className="w-full max-w-xs">
      <div className="flex items-center gap-2.5 text-sm">
        <RadioGroupItem id="uc-plan-starter" value="starter" />
        <Label htmlFor="uc-plan-starter" className="cursor-(--ui-cursor) font-normal">
          Starter — Free for personal projects
        </Label>
      </div>
      <div className="flex items-center gap-2.5 text-sm">
        <RadioGroupItem id="uc-plan-pro" value="pro" />
        <Label htmlFor="uc-plan-pro" className="cursor-(--ui-cursor) font-normal">
          Pro — Unlimited team workspaces
        </Label>
      </div>
      <div className="flex items-center gap-2.5 text-sm">
        <RadioGroupItem id="uc-plan-enterprise" value="enterprise" />
        <Label htmlFor="uc-plan-enterprise" className="cursor-(--ui-cursor) font-normal">
          Enterprise — SSO and custom SLA
        </Label>
      </div>
    </RadioGroup>
  )
}

function SelectRoleExample() {
  const [role, setRole] = useState<string | null>("editor")
  return (
    <div className="w-full max-w-xs">
      <Select value={role} onValueChange={setRole}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Choose role" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="admin">Admin</SelectItem>
          <SelectItem value="editor">Editor</SelectItem>
          <SelectItem value="viewer">Viewer</SelectItem>
        </SelectContent>
      </Select>
    </div>
  )
}

function SliderBudgetExample() {
  const [limit, setLimit] = useState(75)
  return (
    <div className="grid w-full max-w-xs gap-2">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium">Monthly spend alert</span>
        <span className="font-mono text-muted-foreground tabular-nums">${limit}</span>
      </div>
      <Slider
        value={[limit]}
        min={10}
        max={200}
        step={5}
        onValueChange={(val) => setLimit(Array.isArray(val) ? (val[0] ?? 75) : val)}
      />
    </div>
  )
}

function SwitchSettingsExample() {
  const [autoDeploy, setAutoDeploy] = useState(true)
  return (
    <div className="flex w-full max-w-sm items-center justify-between gap-4 rounded-lg border px-3 py-2.5 text-sm">
      <Label htmlFor="uc-auto-deploy" className="grid cursor-(--ui-cursor) gap-0.5 font-normal">
        <span className="font-medium">Automatic preview deploys</span>
        <span className="text-xs text-muted-foreground">
          Build a live URL for every pull request.
        </span>
      </Label>
      <Switch id="uc-auto-deploy" checked={autoDeploy} onCheckedChange={setAutoDeploy} />
    </div>
  )
}

function TextareaNoteExample() {
  const [bio, setBio] = useState("")
  const max = 160
  return (
    <div className="grid w-full max-w-sm gap-1.5">
      <div className="flex items-center justify-between text-xs">
        <Label htmlFor="uc-release-note">Release summary</Label>
        <span className="text-muted-foreground tabular-nums">
          {bio.length}/{max}
        </span>
      </div>
      <Textarea
        id="uc-release-note"
        maxLength={max}
        value={bio}
        onChange={(e) => setBio(e.target.value)}
        placeholder="Summarize what changed in this release…"
      />
    </div>
  )
}

export const formsGuides: Record<string, ComponentGuide> = {
  checkbox: {
    summary:
      "Accessible binary selection control with profile-controlled size, radius, and checked fill tokens.",
    useCases: [
      {
        title: "Preference checkbox with description",
        description: "Wrap Checkbox and its helper text in a label for a generous click target.",
        preview: () => <CheckboxConsentExample />,
        code: `import { useState } from "react"
import { Checkbox } from "@amenus/ui/components/checkbox"

export function DigestPreference() {
  const [agreed, setAgreed] = useState(true)

  return (
    <label className="flex items-start gap-2.5 text-sm">
      <Checkbox checked={agreed} onCheckedChange={setAgreed} className="mt-0.5" />
      <span className="grid gap-0.5">
        <span className="font-medium">Send weekly release digests</span>
        <span className="text-xs text-muted-foreground">
          Summary of component updates and breaking token changes.
        </span>
      </span>
    </label>
  )
}`,
      },
    ],
  },
  combobox: {
    summary:
      "Searchable autocomplete input paired with a Base UI listbox popup for filtering larger option sets.",
    useCases: [
      {
        title: "Filterable framework picker",
        description: "Type to filter choices and select with keyboard or pointer.",
        preview: () => <ComboboxFrameworkExample />,
        code: `import { useState } from "react"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@amenus/ui/components/combobox"

const FRAMEWORKS = ["Next.js", "Vite", "Astro", "Remix", "TanStack Start"]

export function FrameworkPicker() {
  const [value, setValue] = useState<string | null>("Vite")

  return (
    <Combobox items={FRAMEWORKS} value={value} onValueChange={setValue}>
      <ComboboxInput placeholder="Select framework…" />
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
}`,
      },
    ],
  },
  field: {
    summary:
      "Structured form field wrapper that aligns labels, controls, descriptions, and validation errors using the shared spacing scale.",
    anatomyPreview: () => (
      <Field data-invalid className="w-full max-w-xs">
        <FieldLabel htmlFor="anatomy-field-input">Project slug</FieldLabel>
        <InputGroup>
          <InputGroupAddon align="inline-start">
            <Search />
          </InputGroupAddon>
          <InputGroupInput id="anatomy-field-input" defaultValue="amenus-ui" aria-invalid />
          <InputGroupAddon align="inline-end">
            <InputGroupButton variant="ghost" size="xs">
              Reset
            </InputGroupButton>
            <TriangleAlert className="text-destructive" />
          </InputGroupAddon>
        </InputGroup>
        <FieldError>Slug is already taken in this workspace.</FieldError>
        <FieldDescription>Lowercase letters, numbers, and hyphens only.</FieldDescription>
      </Field>
    ),
    useCases: [
      {
        title: "Grouped form fields with helper text",
        description: "Use FieldGroup to space stacked fields consistently across profiles.",
        preview: () => (
          <FieldGroup className="w-full max-w-sm">
            <Field>
              <FieldLabel htmlFor="uc-proj-name">Project name</FieldLabel>
              <Input id="uc-proj-name" defaultValue="amenus-web" />
              <FieldDescription>Used in URLs and deployment subdomains.</FieldDescription>
            </Field>
          </FieldGroup>
        ),
        code: `import { Field, FieldDescription, FieldGroup, FieldLabel } from "@amenus/ui/components/field"
import { Input } from "@amenus/ui/components/input"

export function ProjectNameField() {
  return (
    <FieldGroup>
      <Field>
        <FieldLabel htmlFor="project-name">Project name</FieldLabel>
        <Input id="project-name" defaultValue="amenus-web" />
        <FieldDescription>Used in URLs and deployment subdomains.</FieldDescription>
      </Field>
    </FieldGroup>
  )
}`,
      },
    ],
  },
  input: {
    summary:
      "Single-line text entry field sized on the same four-step control scale as buttons and pickers.",
    useCases: [
      {
        title: "Inline invite form with validation",
        description:
          "Pair Input and Button at the same size so heights and baselines align seamlessly.",
        preview: () => <InputValidationExample />,
        code: `import { useState } from "react"
import { Button } from "@amenus/ui/components/button"
import { Field, FieldDescription, FieldError, FieldLabel } from "@amenus/ui/components/field"
import { Input } from "@amenus/ui/components/input"

export function InviteForm() {
  const [email, setEmail] = useState("alex@company.com")
  const invalid = email.length > 0 && !email.includes("@")

  return (
    <Field data-invalid={invalid || undefined}>
      <FieldLabel htmlFor="invite-email">Work email</FieldLabel>
      <div className="flex gap-2">
        <Input
          id="invite-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={invalid || undefined}
          placeholder="name@company.com"
        />
        <Button type="submit" disabled={invalid || !email}>Invite</Button>
      </div>
      {invalid ? (
        <FieldError>Enter a valid email address.</FieldError>
      ) : (
        <FieldDescription>Teammates receive a one-click workspace invite.</FieldDescription>
      )}
    </Field>
  )
}`,
      },
    ],
  },
  "input-group": {
    summary:
      "Composite field frame that attaches leading/trailing icons, text prefixes, or action buttons inside a single focus ring.",
    anatomyPreview: () => (
      <InputGroup className="w-full max-w-xs">
        <InputGroupAddon align="inline-start">
          <Search />
        </InputGroupAddon>
        <InputGroupInput type="search" defaultValue="Design tokens" />
        <InputGroupAddon align="inline-end">
          <InputGroupButton variant="ghost" size="xs">
            Clear
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    ),
    useCases: [
      {
        title: "Search and email prefixed inputs",
        description:
          "Keep icons and static affixes aligned with the field's horizontal inset and focus state.",
        preview: () => (
          <div className="grid w-full max-w-sm gap-2.5">
            <InputGroup>
              <InputGroupAddon>
                <Search />
              </InputGroupAddon>
              <InputGroupInput type="search" placeholder="Search documentation…" />
            </InputGroup>
            <InputGroup>
              <InputGroupAddon>
                <Mail />
              </InputGroupAddon>
              <InputGroupInput type="email" placeholder="team@amenus.dev" />
            </InputGroup>
          </div>
        ),
        code: `import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@amenus/ui/components/input-group"
import { Search } from "@amenus/ui/lib/icons"

export function SearchField() {
  return (
    <InputGroup>
      <InputGroupAddon>
        <Search />
      </InputGroupAddon>
      <InputGroupInput type="search" placeholder="Search documentation…" />
    </InputGroup>
  )
}`,
      },
    ],
  },
  "input-otp": {
    summary:
      "Segmented one-time passcode input with paste support, keyboard navigation, and grouped visual slots.",
    useCases: [
      {
        title: "Two-factor verification code",
        description: "Split a 6-digit authentication code into two readable 3-digit groups.",
        preview: () => <InputOtpExample />,
        code: `import { useState } from "react"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@amenus/ui/components/input-otp"

export function VerificationCode() {
  const [code, setCode] = useState("")

  return (
    <InputOTP maxLength={6} value={code} onChange={setCode}>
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
  )
}`,
      },
    ],
  },
  label: {
    summary:
      "Accessible form label with compact row, bordered choice, and field heading variants sharing leading-normal typography.",
    useCases: [
      {
        title: "Form control pairing",
        description: "Associate a descriptive Label with its input via htmlFor/id.",
        preview: () => (
          <div className="grid w-full max-w-xs gap-1.5">
            <Label htmlFor="uc-api-label">Webhook endpoint</Label>
            <Input id="uc-api-label" placeholder="https://api.example.com/hook" />
          </div>
        ),
        code: `import { Input } from "@amenus/ui/components/input"
import { Label } from "@amenus/ui/components/label"

export function WebhookInput() {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor="webhook-url">Webhook endpoint</Label>
      <Input id="webhook-url" placeholder="https://api.example.com/hook" />
    </div>
  )
}`,
      },
    ],
  },
  "native-select": {
    summary:
      "Styled native HTML select element using the shared picker surface, radius, and caret spacing for zero-overhead selection.",
    useCases: [
      {
        title: "Region selector in a toolbar",
        description:
          "Use NativeSelect for simple option lists where native OS menus excel on mobile.",
        preview: () => (
          <div className="w-full max-w-xs">
            <NativeSelect defaultValue="us-east" aria-label="Deployment region">
              <NativeSelectOption value="us-east">US East (Virginia)</NativeSelectOption>
              <NativeSelectOption value="eu-central">EU Central (Frankfurt)</NativeSelectOption>
              <NativeSelectOption value="ap-northeast">Asia Pacific (Tokyo)</NativeSelectOption>
            </NativeSelect>
          </div>
        ),
        code: `import { NativeSelect, NativeSelectOption } from "@amenus/ui/components/native-select"

export function RegionSelect() {
  return (
    <NativeSelect defaultValue="us-east" aria-label="Deployment region">
      <NativeSelectOption value="us-east">US East (Virginia)</NativeSelectOption>
      <NativeSelectOption value="eu-central">EU Central (Frankfurt)</NativeSelectOption>
      <NativeSelectOption value="ap-northeast">Asia Pacific (Tokyo)</NativeSelectOption>
    </NativeSelect>
  )
}`,
      },
    ],
  },
  "radio-group": {
    summary:
      "Mutually exclusive radio options with keyboard arrow navigation and profile-defined selection indicators.",
    useCases: [
      {
        title: "Billing plan selection",
        description:
          "Present a short list of mutually exclusive choices where all options should stay visible.",
        preview: () => <RadioPlanExample />,
        code: `import { useState } from "react"
import { RadioGroup, RadioGroupItem } from "@amenus/ui/components/radio-group"

export function PlanSelector() {
  const [plan, setPlan] = useState("pro")

  return (
    <RadioGroup value={plan} onValueChange={setPlan}>
      <label className="flex items-center gap-2.5 text-sm">
        <RadioGroupItem value="starter" />
        <span>Starter — Free for personal projects</span>
      </label>
      <label className="flex items-center gap-2.5 text-sm">
        <RadioGroupItem value="pro" />
        <span>Pro — Unlimited team workspaces</span>
      </label>
    </RadioGroup>
  )
}`,
      },
    ],
  },
  select: {
    summary:
      "Custom popup dropdown picker built on Base UI Select, sharing the picker trigger geometry and action menu item layout.",
    useCases: [
      {
        title: "Member role picker",
        description:
          "Let workspace admins assign permissions with a consistent profile-styled popup.",
        preview: () => <SelectRoleExample />,
        code: `import { useState } from "react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@amenus/ui/components/select"

export function RoleSelect() {
  const [role, setRole] = useState<string | null>("editor")

  return (
    <Select value={role} onValueChange={setRole}>
      <SelectTrigger className="w-full">
        <SelectValue placeholder="Choose role" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="admin">Admin</SelectItem>
        <SelectItem value="editor">Editor</SelectItem>
        <SelectItem value="viewer">Viewer</SelectItem>
      </SelectContent>
    </Select>
  )
}`,
      },
    ],
  },
  slider: {
    summary:
      "Range input slider supporting single values or intervals with keyboard stepping and tabular readouts.",
    useCases: [
      {
        title: "Monthly spend alert threshold",
        description:
          "Pair Slider with a live tabular-nums readout for continuous numeric settings.",
        preview: () => <SliderBudgetExample />,
        code: `import { useState } from "react"
import { Slider } from "@amenus/ui/components/slider"

export function SpendAlertSlider() {
  const [limit, setLimit] = useState(75)

  return (
    <div className="grid gap-2">
      <div className="flex justify-between text-xs">
        <span className="font-medium">Monthly spend alert</span>
        <span className="font-mono tabular-nums">\${limit}</span>
      </div>
      <Slider
        value={[limit]}
        min={10}
        max={200}
        step={5}
        onValueChange={(val) => setLimit(Array.isArray(val) ? (val[0] ?? 75) : val)}
      />
    </div>
  )
}`,
      },
    ],
  },
  switch: {
    summary:
      "Immediate on/off toggle switch for binary settings that take effect right away without a separate submit step.",
    useCases: [
      {
        title: "Settings toggle row",
        description:
          "Pair Switch with a concise title and explanation inside a bordered preference row.",
        preview: () => <SwitchSettingsExample />,
        code: `import { useState } from "react"
import { Switch } from "@amenus/ui/components/switch"

export function AutoDeployToggle() {
  const [autoDeploy, setAutoDeploy] = useState(true)

  return (
    <label className="flex items-center justify-between gap-4 rounded-lg border px-3 py-2.5 text-sm">
      <span className="grid gap-0.5">
        <span className="font-medium">Automatic preview deploys</span>
        <span className="text-xs text-muted-foreground">
          Build a live URL for every pull request.
        </span>
      </span>
      <Switch checked={autoDeploy} onCheckedChange={setAutoDeploy} />
    </label>
  )
}`,
      },
    ],
  },
  textarea: {
    summary:
      "Multi-line text input sharing the field outline, radius, and focus ring with an auto-sizing editor variant.",
    useCases: [
      {
        title: "Release summary with character counter",
        description: "Combine Textarea with a live character counter for bounded descriptions.",
        preview: () => <TextareaNoteExample />,
        code: `import { useState } from "react"
import { Label } from "@amenus/ui/components/label"
import { Textarea } from "@amenus/ui/components/textarea"

export function ReleaseSummaryField() {
  const [summary, setSummary] = useState("")

  return (
    <div className="grid gap-1.5">
      <div className="flex justify-between text-xs">
        <Label htmlFor="release-summary">Release summary</Label>
        <span className="text-muted-foreground tabular-nums">{summary.length}/160</span>
      </div>
      <Textarea
        id="release-summary"
        maxLength={160}
        value={summary}
        onChange={(e) => setSummary(e.target.value)}
        placeholder="Summarize what changed in this release…"
      />
    </div>
  )
}`,
      },
    ],
  },
}
