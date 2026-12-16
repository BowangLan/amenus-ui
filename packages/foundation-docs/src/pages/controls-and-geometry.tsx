import { useState } from "react"
import { Badge } from "@amenus/ui/components/badge"
import { Button, PickerButton } from "@amenus/ui/components/button"
import { ButtonGroup, ButtonGroupText } from "@amenus/ui/components/button-group"
import { Checkbox } from "@amenus/ui/components/checkbox"
import { DirectionProvider } from "@amenus/ui/components/direction"
import { Input } from "@amenus/ui/components/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@amenus/ui/components/input-group"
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
import { Switch } from "@amenus/ui/components/switch"
import { Toggle } from "@amenus/ui/components/toggle"
import { ToggleGroup, ToggleGroupItem } from "@amenus/ui/components/toggle-group"
import { toolbarVariants, type FieldSize } from "@amenus/ui/lib/foundation"
import { controlSizeMeta, radiusFamilyMeta } from "@amenus/ui/lib/foundation-meta"
import {
  Bold,
  CalendarDays,
  Italic,
  Plus,
  Search,
  Settings,
  Star,
  Underline,
  X,
} from "@amenus/ui/lib/icons"
import {
  Callout,
  CodeSnippet,
  Example,
  InlineCode,
  ReferenceTable,
  Section,
  Subsection,
} from "../parts"

function ControlAlignmentPlayground() {
  const [size, setSize] = useState<FieldSize>("default")
  const [query, setQuery] = useState("tokens")
  const [starred, setStarred] = useState(false)

  return (
    <Example
      title="Shared control height alignment"
      caption="Input, InputGroup, Select, NativeSelect, PickerButton, Button, icon-only Button, and Toggle share one baseline and height at every size."
      align="stretch"
      code={`<div className="flex flex-wrap items-center gap-(--ui-space-inline)">
  <Input size="${size}" className="w-36" placeholder="Input" aria-label="Input" />
  <InputGroup size="${size}" className="w-44">
    <InputGroupAddon><Search /></InputGroupAddon>
    <InputGroupInput placeholder="Grouped" aria-label="Grouped" />
  </InputGroup>
  <Select defaultValue="active">
    <SelectTrigger size="${size}" className="w-28"><SelectValue /></SelectTrigger>
    <SelectContent>
      <SelectItem value="active">Active</SelectItem>
      <SelectItem value="draft">Draft</SelectItem>
    </SelectContent>
  </Select>
  <NativeSelect size="${size}" aria-label="Native picker" defaultValue="all">
    <NativeSelectOption value="all">Native</NativeSelectOption>
    <NativeSelectOption value="open">Open</NativeSelectOption>
  </NativeSelect>
  <Button size="${size}" variant="solid"><Plus />Create</Button>
  <Button size="${size}" variant="outline" iconOnly aria-label="Settings"><Settings /></Button>
  <Toggle size="${size}" variant="outline" iconOnly aria-label="Star"><Star /></Toggle>
</div>`}
      toolbar={
        <div role="group" aria-label="Control size step" className="flex gap-1">
          {controlSizeMeta.map((step) => (
            <Button
              key={step.id}
              size="xs"
              variant={size === step.id ? "solid" : "outline"}
              aria-pressed={size === step.id}
              onClick={() => setSize(step.id)}
            >
              {step.id} ({step.neutralHeight})
            </Button>
          ))}
        </div>
      }
    >
      <div className="flex flex-wrap items-center gap-(--ui-space-inline)">
        <Input size={size} className="w-36" placeholder="Entry field" aria-label="Entry field" />
        <InputGroup size={size} className="w-48">
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
          <InputGroupInput
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Grouped search"
            placeholder="Search…"
          />
          {query && (
            <InputGroupAddon align="inline-end">
              <InputGroupButton iconOnly aria-label="Clear search" onClick={() => setQuery("")}>
                <X />
              </InputGroupButton>
            </InputGroupAddon>
          )}
        </InputGroup>
        <Select defaultValue="active">
          <SelectTrigger size={size} className="w-28">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
            <SelectItem value="archived">Archived</SelectItem>
          </SelectContent>
        </Select>
        <NativeSelect size={size} aria-label="Native status" defaultValue="all">
          <NativeSelectOption value="all">Native</NativeSelectOption>
          <NativeSelectOption value="open">Open</NativeSelectOption>
        </NativeSelect>
        <PickerButton size={size} className="w-36">
          <CalendarDays />
          <span>Dec 16</span>
        </PickerButton>
        <Button size={size} variant="solid">
          <Plus />
          Create
        </Button>
        <Button size={size} variant="outline" iconOnly aria-label="Settings">
          <Settings />
        </Button>
        <Toggle
          size={size}
          variant="outline"
          iconOnly
          aria-label="Star"
          pressed={starred}
          onPressedChange={setStarred}
        >
          <Star />
        </Toggle>
      </div>
    </Example>
  )
}

function RadiusFamilyDemo() {
  const [actionRadius, setActionRadius] = useState("9999px")
  const [fieldRadius, setFieldRadius] = useState("3px")
  const [pickerRadius, setPickerRadius] = useState("8px")

  const style = {
    "--ui-action-radius": actionRadius,
    "--ui-field-radius": fieldRadius,
    "--ui-picker-radius": pickerRadius,
    "--ui-popup-trigger-radius": pickerRadius,
    "--ui-toggle-radius": pickerRadius,
  } as React.CSSProperties

  return (
    <Example
      title="Purpose-split corner radius families"
      caption="Independent corner roles let one design system pair pill commands with crisp fields and medium pickers."
      align="stretch"
      code={`:root {
  --ui-action-radius: ${actionRadius};
  --ui-field-radius: ${fieldRadius};
  --ui-picker-radius: ${pickerRadius};
}

/* Override a single button to follow picker corners instead of action corners */
<Button variant="outline" radiusRole="picker">Copy palette</Button>`}
      toolbar={
        <div className="flex flex-wrap items-center gap-(--ui-space-inline)">
          <div className="flex items-center gap-1">
            <span className="text-xs text-muted-foreground">Action:</span>
            {["2px", "8px", "9999px"].map((val) => (
              <Button
                key={val}
                size="xs"
                variant={actionRadius === val ? "soft" : "ghost"}
                aria-pressed={actionRadius === val}
                onClick={() => setActionRadius(val)}
              >
                {val === "9999px" ? "pill" : val}
              </Button>
            ))}
          </div>
          <div className="flex items-center gap-1">
            <span className="text-xs text-muted-foreground">Field:</span>
            {["3px", "8px", "14px"].map((val) => (
              <Button
                key={val}
                size="xs"
                variant={fieldRadius === val ? "soft" : "ghost"}
                aria-pressed={fieldRadius === val}
                onClick={() => setFieldRadius(val)}
              >
                {val}
              </Button>
            ))}
          </div>
          <div className="flex items-center gap-1">
            <span className="text-xs text-muted-foreground">Picker:</span>
            {["4px", "8px", "14px"].map((val) => (
              <Button
                key={val}
                size="xs"
                variant={pickerRadius === val ? "soft" : "ghost"}
                aria-pressed={pickerRadius === val}
                onClick={() => setPickerRadius(val)}
              >
                {val}
              </Button>
            ))}
          </div>
        </div>
      }
    >
      <div
        style={style}
        className="flex flex-wrap items-center justify-center gap-(--ui-space-inline)"
      >
        <Button variant="solid">Command (action)</Button>
        <Button variant="outline" radiusRole="action">
          radiusRole=&quot;action&quot;
        </Button>
        <Button variant="outline" radiusRole="picker">
          radiusRole=&quot;picker&quot;
        </Button>
        <Input className="w-36" defaultValue="Field radius" aria-label="Field radius demo" />
        <Select defaultValue="picker">
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="picker">Picker radius</SelectItem>
            <SelectItem value="other">Option B</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </Example>
  )
}

function ToolbarAndJoinedDemo() {
  const [toolbarSize, setToolbarSize] = useState<FieldSize>("sm")
  const [dir, setDir] = useState<"ltr" | "rtl">("ltr")
  const [range, setRange] = useState("7d")

  return (
    <Example
      title="toolbarVariants & joinedControlEdges"
      caption="toolbarVariants sets --toolbar-control-height once for every control in the bar while keeping badges at their natural height."
      align="stretch"
      code={`import { toolbarVariants } from "@amenus/ui/lib/foundation"
import { Button } from "@amenus/ui/components/button"
import { ButtonGroup, ButtonGroupText } from "@amenus/ui/components/button-group"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@amenus/ui/components/input-group"

export function AppToolbar() {
  return (
    <nav className={toolbarVariants({ size: "${toolbarSize}", className: "flex-wrap gap-(--ui-space-inline)" })}>
      <a className="ui-toolbar-item inline-flex items-center font-medium" href="#controls-toolbar">
        Overview
      </a>
      <InputGroup className="w-44">
        <InputGroupAddon><Search /></InputGroupAddon>
        <InputGroupInput type="search" placeholder="Filter…" aria-label="Filter" />
      </InputGroup>
      <ButtonGroup>
        <ButtonGroupText>Range</ButtonGroupText>
        <Button variant="outline">24h</Button>
        <Button variant="outline">7d</Button>
      </ButtonGroup>
      <Button variant="solid">Publish</Button>
    </nav>
  )
}`}
      toolbar={
        <>
          <div role="group" aria-label="Toolbar density" className="flex gap-1">
            {(["xs", "sm", "default", "lg"] as const).map((s) => (
              <Button
                key={s}
                size="xs"
                variant={toolbarSize === s ? "solid" : "outline"}
                aria-pressed={toolbarSize === s}
                onClick={() => setToolbarSize(s)}
              >
                {s}
              </Button>
            ))}
          </div>
          <Button
            size="xs"
            variant="ghost"
            aria-pressed={dir === "rtl"}
            onClick={() => setDir((d) => (d === "ltr" ? "rtl" : "ltr"))}
          >
            dir={dir}
          </Button>
        </>
      }
    >
      <DirectionProvider direction={dir}>
        <div dir={dir} className="grid gap-(--ui-space-section)">
          <div
            className={toolbarVariants({
              size: toolbarSize,
              className:
                "flex-wrap gap-(--ui-space-inline) rounded-lg border bg-background px-(--ui-space-inline) py-(--ui-space-tight)",
            })}
          >
            <a
              href="#toolbars-and-joined"
              className="ui-toolbar-item inline-flex items-center font-medium text-foreground hover:bg-accent"
            >
              Overview
            </a>
            <InputGroup className="w-44">
              <InputGroupAddon>
                <Search />
              </InputGroupAddon>
              <InputGroupInput type="search" placeholder="Filter…" aria-label="Filter toolbar" />
            </InputGroup>
            <ButtonGroup>
              <ButtonGroupText>Range</ButtonGroupText>
              {(["24h", "7d", "30d"] as const).map((step) => (
                <Button
                  key={step}
                  variant={range === step ? "soft" : "outline"}
                  aria-pressed={range === step}
                  onClick={() => setRange(step)}
                >
                  {step}
                </Button>
              ))}
            </ButtonGroup>
            <Badge variant="soft" intent="success">
              Live
            </Badge>
            <Button variant="solid" className="ms-auto">
              Publish
            </Button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-(--ui-space-group)">
            <div className="grid gap-1">
              <span className="text-xs font-medium text-foreground">
                Joined ToggleGroup (spacing=&#123;0&#125;)
              </span>
              <span className="text-xs text-muted-foreground">
                Logical edges flatten inner corners and collapse shared borders in LTR and RTL.
              </span>
            </div>
            <ToggleGroup variant="outline" spacing={0} defaultValue={["bold"]}>
              <ToggleGroupItem value="bold" iconOnly aria-label="Bold">
                <Bold />
              </ToggleGroupItem>
              <ToggleGroupItem value="italic" iconOnly aria-label="Italic">
                <Italic />
              </ToggleGroupItem>
              <ToggleGroupItem value="underline" iconOnly aria-label="Underline">
                <Underline />
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
        </div>
      </DirectionProvider>
    </Example>
  )
}

function ChoicesAndValidationDemo() {
  const [invalid, setInvalid] = useState(true)
  const [checked, setChecked] = useState(true)
  const [plan, setPlan] = useState("standard")

  return (
    <Example
      title="Choices, focus rings & aria-invalid propagation"
      caption="Tab through the controls to inspect focus rings; toggle invalid state to verify how Input and InputGroup highlight errors."
      align="stretch"
      toolbar={
        <Button
          size="xs"
          variant={invalid ? "destructive" : "outline"}
          aria-pressed={invalid}
          onClick={() => setInvalid((prev) => !prev)}
        >
          aria-invalid={String(invalid)}
        </Button>
      }
    >
      <div className="grid gap-(--ui-space-section) @md:grid-cols-2">
        <div className="grid gap-(--ui-space-inline)">
          <Label htmlFor="invalid-group-demo">API endpoint</Label>
          <InputGroup>
            <InputGroupAddon>https://</InputGroupAddon>
            <InputGroupInput
              id="invalid-group-demo"
              defaultValue={invalid ? "not a valid host" : "api.example.com"}
              aria-invalid={invalid}
            />
          </InputGroup>
          <p className="text-xs text-muted-foreground">
            <InlineCode>.ui-field-group</InlineCode> detects{" "}
            <InlineCode>:has([aria-invalid=&quot;true&quot;])</InlineCode> on the nested input and
            paints the outer error stroke automatically.
          </p>
        </div>

        <div className="grid gap-(--ui-space-group)">
          <Label className="flex items-center gap-(--ui-space-inline)">
            <Checkbox checked={checked} onCheckedChange={setChecked} />
            <span>Enable webhook retries (--ui-check: 14px)</span>
          </Label>
          <RadioGroup value={plan} onValueChange={(v) => setPlan(String(v))}>
            <Label className="flex items-center gap-(--ui-space-inline)">
              <RadioGroupItem value="standard" />
              <span>Standard queue (--ui-radio: 14px)</span>
            </Label>
            <Label className="flex items-center gap-(--ui-space-inline)">
              <RadioGroupItem value="priority" />
              <span>Priority queue</span>
            </Label>
          </RadioGroup>
          <div className="flex items-center gap-(--ui-space-group)">
            <Label className="flex items-center gap-(--ui-space-inline)">
              <Switch defaultChecked />
              <span>Default switch</span>
            </Label>
            <Label className="flex items-center gap-(--ui-space-inline)">
              <Switch size="sm" defaultChecked />
              <span>Small switch</span>
            </Label>
          </div>
        </div>
      </div>
    </Example>
  )
}

export function ControlsAndGeometryPage() {
  return (
    <>
      <Section
        id="control-height-scale"
        title="The 4-step control height scale"
        description="Layer 3 defines four aligned density steps (xs, sm, default, lg) shared by buttons, fields, pickers, toggles, and tabs."
      >
        <p className="text-muted-foreground">
          Passing the same <InlineCode>size</InlineCode> prop aligns an{" "}
          <InlineCode>Input</InlineCode>, <InlineCode>InputGroup</InlineCode>,{" "}
          <InlineCode>SelectTrigger</InlineCode>, <InlineCode>NativeSelect</InlineCode>,{" "}
          <InlineCode>PickerButton</InlineCode>, <InlineCode>Button</InlineCode>, and{" "}
          <InlineCode>Toggle</InlineCode> to the exact same pixel height. Omitting{" "}
          <InlineCode>size</InlineCode> uses <InlineCode>default</InlineCode>. On{" "}
          <InlineCode>Input</InlineCode>, passing a number keeps native HTML{" "}
          <InlineCode>size</InlineCode> (character width) behavior intact.
        </p>

        <ControlAlignmentPlayground />

        <ReferenceTable
          headers={["Size prop", "Layer 1 height & icon", "Recommended context"]}
          rows={controlSizeMeta.map((step) => [
            <InlineCode key={step.id}>size=&quot;{step.id}&quot;</InlineCode>,
            <span key={`${step.id}-h`} className="font-mono text-xs">
              {step.token} ({step.neutralHeight}) · {step.iconToken}
            </span>,
            step.guidance,
          ])}
        />

        <Callout title="Icon-only square hit targets & mobile input zoom">
          <p>
            Set <InlineCode>iconOnly</InlineCode> on <InlineCode>Button</InlineCode>,{" "}
            <InlineCode>Toggle</InlineCode>, or <InlineCode>ToggleGroup</InlineCode> to apply{" "}
            <InlineCode>.ui-control-icon</InlineCode> (
            <InlineCode>width: var(--control-height)</InlineCode> with zero inline padding) and
            always supply an <InlineCode>aria-label</InlineCode>. The older{" "}
            <InlineCode>size=&quot;icon-sm&quot;</InlineCode> spellings remain supported.
          </p>
          <p>
            Editable inputs use <InlineCode>.ui-field-text</InlineCode>, which stays{" "}
            <InlineCode>1rem</InlineCode> (16px) below <InlineCode>48rem</InlineCode> to prevent iOS
            Safari auto-zoom on focus and shifts to <InlineCode>--ui-field-text</InlineCode> on
            wider screens.
          </p>
        </Callout>
      </Section>

      <Section
        id="purpose-radius-families"
        title="Purpose-based corner radius families"
        description="Instead of one flat --radius, Layer 1 and Layer 3 assign corners based on what the control does."
      >
        <p className="text-muted-foreground">
          In <InlineCode>recipes.css</InlineCode>, <InlineCode>.ui-button</InlineCode> reads{" "}
          <InlineCode>--control-radius</InlineCode>, which automatically resolves to{" "}
          <InlineCode>--ui-action-radius</InlineCode> for commands,{" "}
          <InlineCode>--ui-popup-trigger-radius</InlineCode> when acting as a dropdown or popover
          trigger, <InlineCode>--ui-toggle-radius</InlineCode> when carrying{" "}
          <InlineCode>aria-pressed</InlineCode>, <InlineCode>--ui-navigation-radius</InlineCode> in
          pagination, calendars, and non-solid toolbar buttons, and{" "}
          <InlineCode>--ui-field-radius</InlineCode> inside an <InlineCode>InputGroup</InlineCode>.
        </p>

        <RadiusFamilyDemo />

        <ReferenceTable
          headers={["Radius token", "Neutral default", "Controls governed"]}
          rows={radiusFamilyMeta.map((row) => [
            <InlineCode key={row.token}>{row.token}</InlineCode>,
            <span key={`${row.token}-def`} className="font-mono text-xs">
              {row.neutralDefault}
            </span>,
            row.appliesTo,
          ])}
        />
      </Section>

      <Section
        id="toolbars-and-joined"
        title="Toolbars & joined control groups"
        description="Use toolbarVariants to coordinate height across a bar and joinedControlEdges for seamless multi-button strips."
      >
        <p className="text-muted-foreground">
          <InlineCode>toolbarVariants({"{ size }"})</InlineCode> sets{" "}
          <InlineCode>--toolbar-control-height</InlineCode> once on the bar so every descendant
          button, field, picker, toggle, tab, and <InlineCode>ui-toolbar-item</InlineCode> link
          matches — even across wrapper divs. Inside <InlineCode>.ui-toolbar</InlineCode>, focus
          outlines inset automatically (
          <InlineCode>--ui-focus-offset: calc(-1 * var(--ui-focus-width))</InlineCode>) so rings
          never clip at toolbar edges, while{" "}
          <InlineCode>[data-slot=&quot;input-group-addon&quot;]</InlineCode> resets{" "}
          <InlineCode>--toolbar-control-height: initial</InlineCode> so micro buttons inside a
          search box stay small.
        </p>

        <ToolbarAndJoinedDemo />

        <Subsection title="How joinedControlEdges protects seams & vertical stacks">
          <p className="text-muted-foreground">
            Both <InlineCode>ButtonGroup</InlineCode> and{" "}
            <InlineCode>ToggleGroup spacing=&#123;0&#125;</InlineCode> apply{" "}
            <InlineCode>joinedControlEdges</InlineCode> from{" "}
            <InlineCode>@amenus/ui/lib/foundation</InlineCode>. Logical selectors collapse shared
            interior borders to a single 1px divider, flatten adjacent corners, mirror automatically
            in RTL, and clamp vertical end-cap radii to{" "}
            <InlineCode>min(var(--control-radius), var(--control-height) / 2)</InlineCode> so pill
            radii never clip stacked labels.
          </p>
        </Subsection>
      </Section>

      <Section
        id="fields-pickers-choices"
        title="Fields, pickers, choices & validation states"
        description="fieldVariants and pickerTriggerVariants unify entry inputs, custom pickers, native selects, and grouped controls."
      >
        <ReferenceTable
          headers={["Layer 3 helper / surface", "CSS classes", "Key Layer 1 metrics"]}
          rows={[
            [
              <InlineCode key="entry">
                fieldVariants(&#123; surface: &quot;entry&quot; &#125;)
              </InlineCode>,
              <InlineCode key="entry-c">.ui-field .ui-entry</InlineCode>,
              "30% --input fill (--ui-field), --ui-field-gutter (12px), --ui-field-radius, --ui-field-hover, --ui-field-focus.",
            ],
            [
              <InlineCode key="picker">
                pickerTriggerVariants() / surface: &quot;picker&quot;
              </InlineCode>,
              <InlineCode key="picker-c">.ui-field .ui-picker</InlineCode>,
              "--secondary surface with --control-shadow, --ui-picker-gutter, --ui-picker-gap (8px), --ui-picker-radius. NativeSelect reserves exact caret room via calc().",
            ],
            [
              <InlineCode key="group">
                fieldVariants(&#123; surface: &quot;group&quot; &#125;)
              </InlineCode>,
              <InlineCode key="group-c">.ui-field .ui-field-group</InlineCode>,
              'Outer frame owns padding & focus/invalid ring via :has([data-slot="input-group-control"]:focus-visible); nested input adds only --ui-field-gap.',
            ],
            [
              <InlineCode key="comp">
                fieldVariants(&#123; surface: &quot;composer&quot; &#125;)
              </InlineCode>,
              <InlineCode key="comp-c">.ui-composer</InlineCode>,
              "--ui-composer-surface, --ui-composer-radius, --ui-composer-gutter (4px), inset :focus-within ring, and submit action override.",
            ],
          ]}
        />

        <ChoicesAndValidationDemo />

        <CodeSnippet
          title="Focus & feedback timing tokens in neutral.json"
          code={`--ui-feedback-duration: 150ms;   /* Button, toggle, field, switch transitions */
--ui-focus-width: 2px;           /* Focus outline thickness */
--ui-focus-offset: 2px;          /* Outset on standalone controls; inverted in .ui-toolbar */
--ui-field-ring: 1px;            /* Field focus ring width */`}
        />
      </Section>
    </>
  )
}
