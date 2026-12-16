import { useId, useMemo, useState } from "react"
import { Badge } from "@amenus/ui/components/badge"
import { Button, PickerButton } from "@amenus/ui/components/button"
import { ButtonGroup, ButtonGroupText } from "@amenus/ui/components/button-group"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@amenus/ui/components/select"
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
  assertValidProfile,
  DesignSystem,
  withTokens,
  type DeepPartial,
  type PickerConfig,
  type Profile,
} from "@amenus/ui/system"
import linearJson from "@amenus/ui/system/profiles/linear.json"
import neutralJson from "@amenus/ui/system/profiles/neutral.json"
import { Callout, Example, InlineCode, ReferenceTable, Section, Subsection } from "../parts"

assertValidProfile(neutralJson)
assertValidProfile(linearJson)

const neutralProfile: Profile = neutralJson
const linearProfile: Profile = linearJson

type RadiusPresetId = "neutral" | "linear-pill" | "sharp" | "full-pill"

const radiusPresets: readonly {
  readonly id: RadiusPresetId
  readonly label: string
  readonly summary: string
  readonly patch: DeepPartial<Profile> | null
}[] = [
  {
    id: "neutral",
    label: "Neutral uniform 8px",
    summary: "Every control family resolves through {radius.control} → {radius.base} (8px).",
    patch: null,
  },
  {
    id: "linear-pill",
    label: "Linear pill actions",
    summary: "radius.action becomes 9999px while fields, pickers, and toggles stay 8px.",
    patch: { radius: { action: "9999px" } },
  },
  {
    id: "sharp",
    label: "Sharp 2px fields & pickers",
    summary:
      "radius.picker: 2px cascades to field, popupTrigger, toggle, tab, navigation, and buttonGroup via intra-profile links.",
    patch: { radius: { action: "8px", picker: "2px" } },
  },
  {
    id: "full-pill",
    label: "Full pill",
    summary: "Both radius.action and radius.picker resolve to 9999px across every control family.",
    patch: { radius: { action: "9999px", picker: "9999px" } },
  },
]

const linearPickerContract: PickerConfig = {
  gutter: "{control.gutter}",
  gap: "8px",
  textSize: "{typography.textSm.size}",
  caretWidth: "10px",
  defaultFontWeight: "{typography.weights.medium}",
  nonDefaultFontWeight: "{typography.weights.normal}",
  alternatePaddingBlock: "1px",
  textRendering: "optimizeLegibility",
  placeholderColor: "{color.mutedForeground}",
  compactRadius: "6px",
  compactFieldRadius: "6px",
  largeLayout: {
    mode: "inset",
    margin: "1px",
  },
  frame: {
    mode: "painted",
    background: {
      light: "lch(100% 0 282)",
      dark: "lch(17.574% 1.589 272)",
    },
    foreground: {
      light: "lch(20% 1 282)",
      dark: "lch(91.201% 1.65 272)",
    },
    strokeColor: {
      light: { "1x": "lch(0% 0 0 / 10.3%)", "2x": "lch(0% 0 0 / 8.8%)" },
      dark: { "1x": "lch(100% 0 0 / 9.9%)", "2x": "lch(100% 0 0 / 14.9%)" },
    },
    strokeWidth: { "1x": "1px", "2x": "0.5px" },
    shadow: {
      light: [
        { x: "0", y: "3px", blur: "6px", spread: "-2px", color: "lch(0% 0 0 / 2%)" },
        { x: "0", y: "1px", blur: "1px", color: "lch(0% 0 0 / 4%)" },
      ],
      dark: [{ x: "0", y: "0.5px", blur: "1px", spread: "1px", color: "lch(0% 0 0 / 30%)" }],
    },
    duration: "{motion.feedbackDuration}",
    hover: {
      background: {
        light: "lch(95.886% 0 282)",
        dark: "lch(22.202% 1.975 272)",
      },
      strokeColor: {
        light: { "1x": "lch(0% 0 0 / 14.7%)", "2x": "lch(0% 0 0 / 14.7%)" },
        dark: { "1x": "lch(100% 0 0 / 12.4%)", "2x": "lch(100% 0 0 / 24.8%)" },
      },
      duration: "0s",
    },
  },
  caret: {
    layout: "reserved",
    width: "{components.picker.caretWidth}",
    color: "{color.mutedForeground}",
  },
}

function ControlAlignmentPlayground() {
  const [profileId, setProfileId] = useState<"neutral" | "linear">("neutral")
  const [size, setSize] = useState<FieldSize>("default")
  const [query, setQuery] = useState("tokens")
  const [starred, setStarred] = useState(false)

  const activeProfile = profileId === "linear" ? linearProfile : neutralProfile

  return (
    <Example
      title="Shared control height alignment"
      caption="Switch between Neutral and Linear profiles and step across xs, sm, default, and lg inside <DesignSystem scopeId='docs-control-heights'>. Every interactive control shares one baseline and height."
      align="stretch"
      code={`<DesignSystem profile={${profileId}} scopeId="docs-control-heights">
  <div className="flex flex-wrap items-center gap-(--ui-space-inline)">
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
    <PickerButton size="${size}"><CalendarDays /><span>Dec 16</span></PickerButton>
    <Button size="${size}" variant="solid"><Plus data-icon="inline-start" />Create</Button>
    <Button size="${size}" variant="outline" iconOnly aria-label="Settings"><Settings /></Button>
    <Toggle size="${size}" variant="outline" iconOnly aria-label="Star"><Star /></Toggle>
  </div>
</DesignSystem>`}
      toolbar={
        <>
          <div className="flex gap-1">
            {(["neutral", "linear"] as const).map((id) => (
              <Button
                key={id}
                size="xs"
                variant={profileId === id ? "solid" : "outline"}
                aria-pressed={profileId === id}
                onClick={() => setProfileId(id)}
              >
                {id === "neutral" ? "Neutral" : "Linear"}
              </Button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1">
            {controlSizeMeta.map((step) => (
              <Button
                key={step.id}
                size="xs"
                variant={size === step.id ? "soft" : "ghost"}
                aria-pressed={size === step.id}
                onClick={() => setSize(step.id)}
              >
                {step.id} ({step.neutralHeight})
              </Button>
            ))}
          </div>
        </>
      }
    >
      <DesignSystem
        profile={activeProfile}
        scopeId="docs-control-heights"
        className="flex flex-wrap items-center gap-(--ui-space-inline) rounded-lg bg-background p-(--ui-space-section) text-foreground"
      >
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
          <Plus data-icon="inline-start" />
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
      </DesignSystem>
    </Example>
  )
}

function RadiusFamilyDemo() {
  const [presetId, setPresetId] = useState<RadiusPresetId>("linear-pill")
  const [toggled, setToggled] = useState(true)

  const activePreset = radiusPresets.find((preset) => preset.id === presetId) ?? radiusPresets[0]!

  const radiusProfile = useMemo(
    () => (activePreset.patch ? withTokens(neutralProfile, activePreset.patch) : neutralProfile),
    [activePreset],
  )

  const code = `import { DesignSystem, withTokens } from "@amenus/ui/system"
import neutral from "@amenus/ui/system/profiles/neutral.json"

const profile = ${
    activePreset.patch
      ? `withTokens(neutral, ${JSON.stringify(activePreset.patch, null, 2)})`
      : "neutral"
  }

<DesignSystem profile={profile} scopeId="docs-radius-demo">
  <Button variant="solid">Command (action)</Button>
  <Button variant="outline" radiusRole="action">radiusRole="action"</Button>
  <Button variant="outline" radiusRole="picker">radiusRole="picker"</Button>
  <Input defaultValue="Field radius" aria-label="Field radius" />
  <Select defaultValue="picker">...</Select>
</DesignSystem>`

  return (
    <Example
      title="Purpose-split radius playground"
      caption="Powered by <DesignSystem scopeId='docs-radius-demo'> + withTokens(). Compare how radius.action and radius.picker fan out across commands, fields, pickers, toggles, and explicit radiusRole buttons."
      align="stretch"
      code={code}
      toolbar={
        <div className="flex flex-wrap gap-1">
          {radiusPresets.map((preset) => (
            <Button
              key={preset.id}
              size="xs"
              variant={presetId === preset.id ? "solid" : "outline"}
              aria-pressed={presetId === preset.id}
              onClick={() => setPresetId(preset.id)}
            >
              {preset.label}
            </Button>
          ))}
        </div>
      }
    >
      <DesignSystem
        profile={radiusProfile}
        scopeId="docs-radius-demo"
        className="grid gap-(--ui-space-group) rounded-lg bg-background p-(--ui-space-section) text-foreground"
      >
        <div className="flex flex-wrap items-center justify-center gap-(--ui-space-inline)">
          <Button variant="solid">Command (action)</Button>
          <Button variant="outline" radiusRole="action">
            radiusRole=&quot;action&quot;
          </Button>
          <Button variant="outline" radiusRole="picker">
            radiusRole=&quot;picker&quot;
          </Button>
          <Input className="w-36" defaultValue="Field radius" aria-label="Field radius demo" />
          <Select defaultValue="picker">
            <SelectTrigger className="w-36" aria-label="Picker radius demo">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="picker">Picker radius</SelectItem>
              <SelectItem value="other">Option B</SelectItem>
            </SelectContent>
          </Select>
          <Toggle variant="outline" pressed={toggled} onPressedChange={setToggled}>
            Toggle
          </Toggle>
        </div>
        <output className="text-center text-xs text-muted-foreground">
          {activePreset.summary}
        </output>
      </DesignSystem>
    </Example>
  )
}

function ComponentModesPlayground() {
  const restingInputId = useId()
  const invalidInputId = useId()
  const groupInputId = useId()
  const [fieldFrameMode, setFieldFrameMode] = useState<"border" | "inset">("border")
  const [pickerMode, setPickerMode] = useState<"neutral" | "linear">("linear")
  const [outlineFrameMode, setOutlineFrameMode] = useState<"border" | "inset">("border")
  const [iconInsetMode, setIconInsetMode] = useState<"uniform" | "asymmetric">("asymmetric")

  const modesProfile = useMemo(() => {
    const patch: DeepPartial<Profile> = {
      components: {
        field: {
          frame:
            fieldFrameMode === "inset"
              ? {
                  mode: "inset",
                  strokeWidth: "2px",
                  restColor: "{color.input}",
                  hoverColor: "{color.fieldHover}",
                  focusColor: "{color.fieldFocus}",
                  invalidColor: "{color.destructive}",
                }
              : neutralProfile.components.field.frame,
        },
        picker: pickerMode === "linear" ? linearPickerContract : neutralProfile.components.picker,
        button: {
          outlineFrame:
            outlineFrameMode === "inset"
              ? {
                  mode: "inset",
                  strokeWidth: "1.5px",
                  strokeFallback: "{color.input}",
                }
              : { mode: "border" },
          iconInset:
            iconInsetMode === "asymmetric"
              ? { mode: "asymmetric", sm: "6px", lg: "8px" }
              : { mode: "uniform" },
        },
      },
    }
    return withTokens(neutralProfile, patch)
  }, [fieldFrameMode, pickerMode, outlineFrameMode, iconInsetMode])

  const code = `const custom = withTokens(neutral, {
  components: {
    field: {
      frame: ${
        fieldFrameMode === "inset"
          ? `{
        mode: "inset",
        strokeWidth: "2px",
        restColor: "{color.input}",
        hoverColor: "{color.fieldHover}",
        focusColor: "{color.fieldFocus}",
        invalidColor: "{color.destructive}",
      }`
          : `{
        mode: "border",
        borderWidth: "1px",
        defaultBorderWidth: "1px",
        borderColor: "{color.input}",
        hoverBorderColor: "{color.fieldHover}",
        focusBorderColor: "{color.fieldFocus}",
        focusRingColor: "{color.fieldFocus}",
        invalidBorderColor: "{color.destructive}",
        invalidRingColor: { alpha: ["{color.destructive}", 0.2] },
      }`
      },
    },
    picker: {
      frame: { mode: "${pickerMode === "linear" ? "painted" : "border"}", /* ... */ },
      caret: { layout: "${pickerMode === "linear" ? "reserved" : "inline"}", /* ... */ },
      largeLayout: ${pickerMode === "linear" ? '{ mode: "inset", margin: "1px" }' : '{ mode: "standard" }'},
    },
    button: {
      outlineFrame: ${
        outlineFrameMode === "inset"
          ? '{ mode: "inset", strokeWidth: "1.5px", strokeFallback: "{color.input}" }'
          : '{ mode: "border" }'
      },
      iconInset: ${
        iconInsetMode === "asymmetric"
          ? '{ mode: "asymmetric", sm: "6px", lg: "8px" }'
          : '{ mode: "uniform" }'
      },
    },
  },
})`

  return (
    <Example
      title="Discriminated-union mode switcher"
      caption="Toggle field.frame, picker.{frame, caret, largeLayout}, and button.{outlineFrame, iconInset} live inside <DesignSystem scopeId='docs-control-modes'>. Hover and focus the inputs to inspect every state."
      align="stretch"
      code={code}
      toolbar={
        <div className="flex flex-wrap items-center gap-x-(--ui-space-group) gap-y-(--ui-space-tight)">
          <div className="flex items-center gap-1">
            <span className="text-xs text-muted-foreground">field.frame:</span>
            {(["border", "inset"] as const).map((mode) => (
              <Button
                key={mode}
                size="xs"
                variant={fieldFrameMode === mode ? "solid" : "outline"}
                aria-pressed={fieldFrameMode === mode}
                onClick={() => setFieldFrameMode(mode)}
              >
                {mode}
              </Button>
            ))}
          </div>
          <div className="flex items-center gap-1">
            <span className="text-xs text-muted-foreground">picker:</span>
            {(["neutral", "linear"] as const).map((mode) => (
              <Button
                key={mode}
                size="xs"
                variant={pickerMode === mode ? "solid" : "outline"}
                aria-pressed={pickerMode === mode}
                onClick={() => setPickerMode(mode)}
              >
                {mode === "neutral" ? "Neutral (border)" : "Linear (painted)"}
              </Button>
            ))}
          </div>
          <div className="flex items-center gap-1">
            <span className="text-xs text-muted-foreground">button.outlineFrame:</span>
            {(["border", "inset"] as const).map((mode) => (
              <Button
                key={mode}
                size="xs"
                variant={outlineFrameMode === mode ? "soft" : "ghost"}
                aria-pressed={outlineFrameMode === mode}
                onClick={() => setOutlineFrameMode(mode)}
              >
                {mode}
              </Button>
            ))}
          </div>
          <div className="flex items-center gap-1">
            <span className="text-xs text-muted-foreground">button.iconInset:</span>
            {(["uniform", "asymmetric"] as const).map((mode) => (
              <Button
                key={mode}
                size="xs"
                variant={iconInsetMode === mode ? "soft" : "ghost"}
                aria-pressed={iconInsetMode === mode}
                onClick={() => setIconInsetMode(mode)}
              >
                {mode}
              </Button>
            ))}
          </div>
        </div>
      }
    >
      <DesignSystem
        profile={modesProfile}
        scopeId="docs-control-modes"
        className="grid gap-(--ui-space-section) rounded-lg bg-background p-(--ui-space-section) text-foreground"
      >
        <div className="grid gap-(--ui-space-group) @lg:grid-cols-3">
          <div className="grid gap-(--ui-space-detail)">
            <Label htmlFor={restingInputId}>Resting / hover / focus</Label>
            <Input
              id={restingInputId}
              defaultValue="api.example.com"
              placeholder="Hover or focus me"
            />
          </div>
          <div className="grid gap-(--ui-space-detail)">
            <Label htmlFor={invalidInputId}>Invalid (aria-invalid=&quot;true&quot;)</Label>
            <Input id={invalidInputId} defaultValue="not a valid host" aria-invalid="true" />
          </div>
          <div className="grid gap-(--ui-space-detail)">
            <Label htmlFor={groupInputId}>Field group invalid propagation</Label>
            <InputGroup>
              <InputGroupAddon>https://</InputGroupAddon>
              <InputGroupInput id={groupInputId} defaultValue="bad host" aria-invalid="true" />
            </InputGroup>
          </div>
        </div>

        <div className="grid gap-(--ui-space-inline) border-t pt-(--ui-space-group)">
          <span className="text-xs font-medium text-muted-foreground">
            Select picker (
            {pickerMode === "linear"
              ? "painted · reserved caret · lg inset"
              : "border · inline caret · lg standard"}
            )
          </span>
          <div className="flex flex-wrap items-center gap-(--ui-space-inline)">
            <Select defaultValue="design">
              <SelectTrigger size="sm" className="w-32" aria-label="Small picker">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="design">Small (sm)</SelectItem>
                <SelectItem value="product">Product</SelectItem>
              </SelectContent>
            </Select>
            <Select defaultValue="design">
              <SelectTrigger size="default" className="w-36" aria-label="Default picker">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="design">Default (28px)</SelectItem>
                <SelectItem value="product">Product</SelectItem>
              </SelectContent>
            </Select>
            <Select defaultValue="design">
              <SelectTrigger size="lg" className="w-40" aria-label="Large picker">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="design">Large (lg)</SelectItem>
                <SelectItem value="product">Product</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid gap-(--ui-space-inline) border-t pt-(--ui-space-group)">
          <span className="text-xs font-medium text-muted-foreground">
            Button modes (outlineFrame: {outlineFrameMode} · iconInset: {iconInsetMode} ·
            softDanger)
          </span>
          <div className="flex flex-wrap items-center gap-(--ui-space-inline)">
            <Button variant="outline" size="sm">
              <Plus data-icon="inline-start" />
              Outline sm
            </Button>
            <Button variant="outline" size="lg">
              <Plus data-icon="inline-start" />
              Outline lg
            </Button>
            <Button variant="outline" size="sm" iconOnly aria-label="Icon only button">
              <Plus />
            </Button>
            <Button variant="soft" intent="danger">
              Soft danger
            </Button>
          </div>
        </div>
      </DesignSystem>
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
      caption="toolbarVariants sets --toolbar-control-height once for every control in the bar while keeping badges at their natural height. Toggle LTR/RTL to verify logical seam collapsing."
      align="stretch"
      code={`import { DirectionProvider } from "@amenus/ui/components/direction"
import { toolbarVariants } from "@amenus/ui/lib/foundation"
import { Button } from "@amenus/ui/components/button"
import { ButtonGroup, ButtonGroupText } from "@amenus/ui/components/button-group"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@amenus/ui/components/input-group"
import { ToggleGroup, ToggleGroupItem } from "@amenus/ui/components/toggle-group"

export function AppToolbar() {
  return (
    <DirectionProvider direction="${dir}">
      <nav dir="${dir}" className={toolbarVariants({ size: "${toolbarSize}", className: "flex-wrap gap-(--ui-space-inline)" })}>
        <a className="ui-toolbar-item inline-flex items-center font-medium" href="#toolbars-and-joined">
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
    </DirectionProvider>
  )
}`}
      toolbar={
        <>
          <div className="flex gap-1">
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
            variant={dir === "rtl" ? "soft" : "ghost"}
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

export function ControlsAndGeometryPage() {
  return (
    <>
      <Section
        id="control-height-scale"
        title="Control height scale"
        description="Four profile-defined heights (control.heights.{xs, sm, default, lg}) keep inputs, pickers, buttons, and toggles aligned on one horizontal baseline."
      >
        <p className="text-muted-foreground">
          Passing the same <InlineCode>size</InlineCode> prop aligns <InlineCode>Input</InlineCode>,{" "}
          <InlineCode>InputGroup</InlineCode>, <InlineCode>SelectTrigger</InlineCode>,{" "}
          <InlineCode>NativeSelect</InlineCode>, <InlineCode>PickerButton</InlineCode>,{" "}
          <InlineCode>Button</InlineCode>, and <InlineCode>Toggle</InlineCode> to the exact pixel
          height emitted from <InlineCode>control.heights.*</InlineCode>. Omitting{" "}
          <InlineCode>size</InlineCode> resolves to <InlineCode>default</InlineCode> (
          <InlineCode>28px</InlineCode>). On <InlineCode>Input</InlineCode>, passing a numeric{" "}
          <InlineCode>size</InlineCode> preserves native HTML character-width behavior.
        </p>

        <ControlAlignmentPlayground />

        <ReferenceTable
          headers={["Size prop", "JSON height & icon paths", "Recommended context"]}
          rows={controlSizeMeta.map((step) => [
            <InlineCode key={step.id}>size=&quot;{step.id}&quot;</InlineCode>,
            <div key={`${step.id}-h`} className="grid gap-0.5 font-mono text-xs">
              <span className="text-foreground">
                {step.jsonPath} → {step.token} ({step.neutralHeight})
              </span>
              <span className="text-muted-foreground">{step.iconPath}</span>
            </div>,
            step.guidance,
          ])}
        />

        <Callout title="Square iconOnly targets & mobile input zoom protection">
          <p>
            Set <InlineCode>iconOnly</InlineCode> on <InlineCode>Button</InlineCode>,{" "}
            <InlineCode>Toggle</InlineCode>, or <InlineCode>ToggleGroup</InlineCode> to emit{" "}
            <InlineCode>.ui-control-icon</InlineCode> (
            <InlineCode>width: var(--control-height); padding-inline: 0</InlineCode>) and always
            provide an <InlineCode>aria-label</InlineCode>.
          </p>
          <p>
            Editable entries use <InlineCode>.ui-field-text</InlineCode>, which holds{" "}
            <InlineCode>1rem</InlineCode> (16px) below <InlineCode>48rem</InlineCode> to prevent iOS
            Safari auto-zoom on focus, then switches to <InlineCode>--ui-field-text</InlineCode> on
            wider viewports.
          </p>
        </Callout>
      </Section>

      <Section
        id="purpose-radius-families"
        title="Purpose radius families"
        description="Profile JSON splits corner radii by control purpose (radius.*) so one design language can mix pill commands with crisp fields and medium pickers."
      >
        <p className="text-muted-foreground">
          Instead of flattening every control onto one <InlineCode>--radius</InlineCode>,{" "}
          <InlineCode>translateProfile()</InlineCode> maps each <InlineCode>radius.*</InlineCode>{" "}
          path to a semantic custom property and routes <InlineCode>.ui-button</InlineCode> through{" "}
          <InlineCode>--control-radius</InlineCode> based on context: command buttons read{" "}
          <InlineCode>radius.action</InlineCode>, dropdown/popover triggers read{" "}
          <InlineCode>radius.popupTrigger</InlineCode>, pressed toggles read{" "}
          <InlineCode>radius.toggle</InlineCode>, toolbar &amp; navigation buttons read{" "}
          <InlineCode>radius.navigation</InlineCode>, and buttons inside an{" "}
          <InlineCode>InputGroup</InlineCode> read <InlineCode>radius.field</InlineCode>. Pass{" "}
          <InlineCode>radiusRole=&quot;action&quot;</InlineCode> or{" "}
          <InlineCode>radiusRole=&quot;picker&quot;</InlineCode> on any{" "}
          <InlineCode>Button</InlineCode> to pin its corner family explicitly.
        </p>

        <RadiusFamilyDemo />

        <ReferenceTable
          headers={["JSON path & CSS variable", "Neutral / Linear", "Controls governed"]}
          rows={radiusFamilyMeta.map((row) => [
            <div key={row.jsonPath} className="grid gap-0.5 font-mono text-xs">
              <span className="text-foreground">{row.jsonPath}</span>
              <span className="text-muted-foreground">{row.token}</span>
            </div>,
            <div key={`${row.jsonPath}-vals`} className="grid gap-0.5 font-mono text-xs">
              <span>N: {row.neutralValue}</span>
              <span>L: {row.linearValue}</span>
            </div>,
            row.appliesTo,
          ])}
        />
      </Section>

      <Section
        id="button-field-picker-modes"
        title="Button, field & picker modes"
        description="Every structural rendering mode is a required discriminated union in Profile JSON — zero optional override flags and zero hidden CSS defaults."
      >
        <p className="text-muted-foreground">
          Rather than layering override stylesheets on top of hardcoded recipes, Part 1 declares
          each component&apos;s exact visual contract via required <InlineCode>mode</InlineCode> and{" "}
          <InlineCode>layout</InlineCode> discriminants. Part 2 validates every branch strictly in{" "}
          <InlineCode>validateProfile()</InlineCode> and emits only the CSS rules for the chosen
          branch inside <InlineCode>@layer components</InlineCode>.
        </p>

        <ComponentModesPlayground />

        <Subsection title="Button contract (components.button)">
          <ReferenceTable
            headers={["JSON path", "Modes & values", "Behavior"]}
            rows={[
              [
                <InlineCode key="of">components.button.outlineFrame</InlineCode>,
                <InlineCode key="of-m">mode: &quot;border&quot; | &quot;inset&quot;</InlineCode>,
                "border paints border-color; inset removes the border and draws an inset box-shadow stroke (strokeWidth, strokeFallback), automatically reverting to borders inside .ui-button-group so shared seams collapse.",
              ],
              [
                <InlineCode key="ii">components.button.iconInset</InlineCode>,
                <InlineCode key="ii-m">
                  mode: &quot;uniform&quot; | &quot;asymmetric&quot;
                </InlineCode>,
                'uniform uses sizes.*.gutter on both edges; asymmetric tightens the icon-bearing side on sm and lg labeled buttons via :has([data-icon="inline-start|end"]) (Linear: sm 6px, lg 8px).',
              ],
              [
                <InlineCode key="sz">
                  components.button.sizes.&#123;xs, sm, default, lg&#125;
                </InlineCode>,
                <InlineCode key="sz-m">gutter, gap, fontSize, radius, labeledIconSize</InlineCode>,
                "Per-size button metrics. Labeled gap, fontSize, labeledIconSize, and asymmetric iconInset stay scoped to .ui-button.ui-control-<size>:not(.ui-control-icon) so icon-only square buttons keep their base centered geometry.",
              ],
              [
                <InlineCode key="sd">components.button.softDanger*</InlineCode>,
                <InlineCode key="sd-m">
                  softDangerBorderColor, softDangerShadow, softDangerBackgroundClip
                </InlineCode>,
                "Dedicated .ui-button.ui-soft.ui-danger contract (transparent border, no shadow, border-box clip in Neutral & Linear) so tinted destructive pills stay crisp on light and dark surfaces.",
              ],
            ]}
          />
        </Subsection>

        <Subsection title="Field & picker contracts (components.field · components.picker)">
          <ReferenceTable
            headers={["JSON path", "Modes & values", "Behavior"]}
            rows={[
              [
                <InlineCode key="ff">components.field.frame</InlineCode>,
                <InlineCode key="ff-m">mode: &quot;border&quot; | &quot;inset&quot;</InlineCode>,
                "border uses outer borders + outward focusRingWidth ring (with rest, hover, focus, invalid colors); inset uses border: 0 + inset box-shadow strokeWidth across all four states. .ui-field-group propagates :has([aria-invalid='true']) automatically.",
              ],
              [
                <InlineCode key="fs">
                  components.field.sizes.&#123;xs, sm, default, lg&#125;
                </InlineCode>,
                <InlineCode key="fs-m">radius, gutter, gap, textSize, iconSize</InlineCode>,
                "Per-size field geometry; sm links to components.picker.compactFieldRadius so compact inputs and selects match corners (8px Neutral, 6px Linear).",
              ],
              [
                <InlineCode key="pf">components.picker.frame</InlineCode>,
                <InlineCode key="pf-m">mode: &quot;border&quot; | &quot;painted&quot;</InlineCode>,
                "Neutral uses border (secondary fill, borderColor, shadow.control); Linear uses painted (padding-box fill, ::after hairline overlay stroke, 2dppx thinPixel width, and instant 0s hover transition).",
              ],
              [
                <InlineCode key="pc">components.picker.caret</InlineCode>,
                <InlineCode key="pc-m">
                  layout: &quot;inline&quot; | &quot;reserved&quot;
                </InlineCode>,
                "inline places the chevron in normal flex flow at --ui-field-icon; reserved pins an absolute caret lane of caretWidth (10px) and reserves exact inline-end padding via calc().",
              ],
              [
                <InlineCode key="pl">components.picker.largeLayout</InlineCode>,
                <InlineCode key="pl-m">mode: &quot;standard&quot; | &quot;inset&quot;</InlineCode>,
                "standard keeps lg pickers at full --ui-control-lg (32px); inset subtracts 2 * margin and adds margin-block (Linear: 1px) outside toolbars.",
              ],
            ]}
          />
        </Subsection>
      </Section>

      <Section
        id="toolbars-and-joined"
        title="Toolbars & joined groups"
        description="Coordinate density across an entire bar with toolbarVariants and collapse interior seams across LTR and RTL with joinedControlEdges."
      >
        <p className="text-muted-foreground">
          <InlineCode>toolbarVariants({"{ size }"})</InlineCode> sets{" "}
          <InlineCode>--toolbar-control-height</InlineCode> once on{" "}
          <InlineCode>.ui-toolbar</InlineCode> so every descendant button, field, picker, toggle,
          tab, and <InlineCode>ui-toolbar-item</InlineCode> link aligns — even across wrapper divs.
          Inside <InlineCode>.ui-toolbar</InlineCode>, focus outlines flip inward (
          <InlineCode>--ui-focus-offset: calc(-1 * var(--ui-focus-width))</InlineCode>, and bordered
          fields use inset focus rings) so indicators never clip at bar edges, non-solid buttons
          adopt <InlineCode>radius.navigation</InlineCode>, and{" "}
          <InlineCode>[data-slot=&quot;input-group-addon&quot;]</InlineCode> resets{" "}
          <InlineCode>--toolbar-control-height: initial</InlineCode> so micro buttons inside search
          fields stay compact.
        </p>

        <ToolbarAndJoinedDemo />

        <Subsection title="How joinedControlEdges protects seams & vertical stacks">
          <p className="text-muted-foreground">
            Both <InlineCode>ButtonGroup</InlineCode> (using{" "}
            <InlineCode>radius.buttonGroup</InlineCode>) and{" "}
            <InlineCode>ToggleGroup spacing=&#123;0&#125;</InlineCode> apply{" "}
            <InlineCode>joinedControlEdges</InlineCode> from{" "}
            <InlineCode>@amenus/ui/lib/foundation</InlineCode>. Logical selectors collapse shared
            interior borders to a single divider, flatten adjacent corners, mirror automatically
            under <InlineCode>DirectionProvider direction=&quot;rtl&quot;</InlineCode>, and clamp
            vertical end-cap radii to{" "}
            <InlineCode>min(var(--control-radius), var(--control-height) / 2)</InlineCode> so pill
            actions never clip stacked labels.
          </p>
        </Subsection>
      </Section>
    </>
  )
}
