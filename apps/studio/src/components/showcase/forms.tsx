import { Fragment, useState, type ReactNode } from "react"
import { Button } from "@amenus/ui/components/button"
import { Card, CardContent } from "@amenus/ui/components/card"
import { Checkbox } from "@amenus/ui/components/checkbox"
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  useComboboxAnchor,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
} from "@amenus/ui/components/combobox"
import {
  Field,
  FieldSet,
  FieldGroup,
  FieldContent,
  FieldLegend,
  FieldSeparator,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@amenus/ui/components/field"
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
import {
  NativeSelect,
  NativeSelectOptGroup,
  NativeSelectOption,
} from "@amenus/ui/components/native-select"
import { RadioGroup, RadioGroupItem } from "@amenus/ui/components/radio-group"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectLabel,
  SelectSeparator,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@amenus/ui/components/select"
import { Slider } from "@amenus/ui/components/slider"
import { Switch } from "@amenus/ui/components/switch"
import { Textarea } from "@amenus/ui/components/textarea"
import { controlSizes, intents, surfaceVariants, type FieldSize } from "@amenus/ui/system/recipes/hooks"

import { toast } from "@amenus/ui/components/toast"
import { Mail, ArrowUp, UsersRound } from "@amenus/ui/lib/icons"
import { PreviewGrid, PreviewCell, PreviewOptions } from "./preview-matrix"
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
  const [single, setSingle] = useState(40)
  const [range, setRange] = useState([25, 75])
  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Single</span>
          <span className="tabular-nums">{single}%</span>
        </div>
        <Slider
          value={single}
          getAriaLabel={() => "Single"}
          onValueChange={(next) => setSingle(Array.isArray(next) ? next[0] : next)}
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
          getAriaLabel={(index) => (index === 0 ? "Minimum" : "Maximum")}
          onValueChange={(next) => setRange(Array.isArray(next) ? [...next] : [next])}
        />
      </div>
      <div className="space-y-2">
        <span className="text-xs text-muted-foreground">Disabled</span>
        <Slider defaultValue={60} getAriaLabel={() => "Disabled"} disabled />
      </div>
    </div>
  )
}

type Access = { disabled: boolean; readOnly: boolean; "aria-invalid": boolean }

function ControlStates({
  children,
  allowReadOnly = true,
}: {
  children: (props: Access) => ReactNode
  allowReadOnly?: boolean
}) {
  return (
    <PreviewOptions
      label="State"
      options={allowReadOnly ? ["Enabled", "Read only", "Disabled"] : ["Enabled", "Disabled"]}
    >
      {(state) => (
        <PreviewOptions label="Validation" options={["Valid", "Invalid"]}>
          {(validation) =>
            children({
              disabled: state === "Disabled",
              readOnly: state === "Read only",
              "aria-invalid": validation === "Invalid",
            })
          }
        </PreviewOptions>
      )}
    </PreviewOptions>
  )
}

function ValueGrid({
  children,
}: {
  children: (size: FieldSize, filled: boolean, label: string) => ReactNode
}) {
  return (
    <PreviewGrid min="13rem">
      {FIELD_SIZES.flatMap((size) =>
        [false, true].map((filled) => {
          const label = `${size} · ${filled ? "Filled" : "Empty"}`
          return (
            <PreviewCell label={label} key={label}>
              {children(size, filled, label)}
            </PreviewCell>
          )
        }),
      )}
    </PreviewGrid>
  )
}

function InputMatrix() {
  return (
    <PreviewOptions
      label="Type"
      options={[
        "text",
        "search",
        "number",
        "email",
        "url",
        "password",
        "tel",
        "date",
        "time",
        "datetime-local",
        "month",
        "week",
        "color",
        "file",
      ]}
    >
      {(type) => {
        const samples: Record<string, string> = {
          text: "Amenus",
          search: "Invoices",
          number: "84",
          email: "lee@example.com",
          url: "https://example.com",
          password: "sample",
          tel: "+1 555 0100",
          date: "2026-04-01",
          time: "09:30",
          "datetime-local": "2026-04-01T09:30",
          month: "2026-04",
          week: "2026-W14",
          color: "#465dda",
        }
        return (
          <ControlStates key={type} allowReadOnly={type !== "file" && type !== "color"}>
            {(props) => (
              <PreviewGrid min="13rem">
                {FIELD_SIZES.flatMap((size) =>
                  (type === "file" ? [false] : type === "color" ? [true] : [false, true]).map(
                    (filled) => {
                      const label = `${size} · ${type === "file" ? "Choose file" : filled ? "Filled" : "Empty"}`
                      return (
                        <PreviewCell key={label} label={label}>
                          <Input
                            {...props}
                            type={type}
                            size={size}
                            aria-label={label}
                            placeholder="Enter a value"
                            defaultValue={filled ? samples[type] : undefined}
                          />
                        </PreviewCell>
                      )
                    },
                  ),
                )}
              </PreviewGrid>
            )}
          </ControlStates>
        )
      }}
    </PreviewOptions>
  )
}

const addonTypes = [
  "Text",
  "Icon + text",
  "Icon",
  "Button",
  "Icon + button",
  "Icon button",
  "None",
] as const

function AddonOptions({
  children,
}: {
  children: (
    addon: (typeof addonTypes)[number],
    buttonProps?: {
      variant: keyof typeof surfaceVariants.variant
      intent?: keyof typeof intents
      size: FieldSize
    },
  ) => ReactNode
}) {
  const variants = Object.keys(surfaceVariants.variant) as (keyof typeof surfaceVariants.variant)[]
  const tones = Object.keys(intents) as (keyof typeof intents)[]
  return (
    <PreviewOptions label="Add-on" options={addonTypes}>
      {(addon) =>
        addon === "Button" || addon === "Icon + button" || addon === "Icon button" ? (
          <PreviewOptions label="Button" options={variants}>
            {(variant) => (
              <PreviewOptions label="Intent" options={["Inherited", ...tones]}>
                {(intent) => (
                  <PreviewOptions label="Button size" options={FIELD_SIZES}>
                    {(size) =>
                      children(addon, {
                        variant,
                        intent: intent === "Inherited" ? undefined : intent,
                        size,
                      })
                    }
                  </PreviewOptions>
                )}
              </PreviewOptions>
            )}
          </PreviewOptions>
        ) : (
          children(addon)
        )
      }
    </PreviewOptions>
  )
}

function InputGroupMatrix() {
  return (
    <ControlStates>
      {(props) => (
        <PreviewOptions label="Control" options={["Input", "Numeric", "Textarea"]}>
          {(control) => (
            <PreviewOptions label="Content" options={["Empty", "Filled"]}>
              {(content) => (
                <AddonOptions>
                  {(addon, buttonProps) => (
                    <PreviewGrid min="13rem">
                      {(["default", "composer"] as const).flatMap((variant) => {
                        const positions =
                          variant === "composer"
                            ? (["inline-start", "inline-end"] as const)
                            : (["inline-start", "inline-end", "block-start", "block-end"] as const)
                        return FIELD_SIZES.flatMap((size) =>
                          positions
                            .slice(0, addon === "None" ? 1 : positions.length)
                            .map((align) => {
                              const label = [variant, size, addon !== "None" && align]
                                .filter(Boolean)
                                .join(" · ")
                              const numeric = control === "Numeric"
                              const field = {
                                ...props,
                                "aria-label": label,
                                placeholder: numeric ? "Amount" : "Message",
                                defaultValue:
                                  content === "Filled" ? (numeric ? "120" : "Hello") : undefined,
                              }
                              return (
                                <PreviewCell key={label} label={label}>
                                  <InputGroup variant={variant} size={size} key={control + content}>
                                    {control === "Textarea" ? (
                                      <InputGroupTextarea rows={2} {...field} />
                                    ) : (
                                      <InputGroupInput
                                        {...field}
                                        inputMode={numeric ? "decimal" : "text"}
                                      />
                                    )}
                                    {addon !== "None" && (
                                      <InputGroupAddon align={align}>
                                        {buttonProps ? (
                                          <InputGroupButton
                                            aria-label="Send"
                                            disabled={props.disabled}
                                            iconOnly={addon === "Icon button"}
                                            {...buttonProps}
                                            onClick={() => toast.add({ title: "Message sent" })}
                                          >
                                            {addon !== "Button" && <ArrowUp />}
                                            {addon !== "Icon button" && "Send"}
                                          </InputGroupButton>
                                        ) : (
                                          <InputGroupText>
                                            {addon !== "Text" && <Mail />}
                                            {addon !== "Icon" && "To"}
                                          </InputGroupText>
                                        )}
                                      </InputGroupAddon>
                                    )}
                                  </InputGroup>
                                </PreviewCell>
                              )
                            }),
                        )
                      })}
                    </PreviewGrid>
                  )}
                </AddonOptions>
              )}
            </PreviewOptions>
          )}
        </PreviewOptions>
      )}
    </ControlStates>
  )
}

function OtpMatrix() {
  return (
    <ControlStates>
      {(props) => (
        <PreviewOptions label="Digits" options={["4", "6"]}>
          {(digits) => (
            <PreviewGrid min="16rem">
              {[false, true].flatMap((expanded) =>
                [false, true].flatMap((split) =>
                  ["Empty", "Partial", "Complete"].map((state) => {
                    const length = Number(digits)
                    const code = "482910".slice(0, length)
                    const label = [
                      expanded ? "Expanded" : "Default",
                      split ? "Split" : "Joined",
                      state,
                    ].join(" · ")
                    const slots = Array.from({ length }, (_, index) => (
                      <InputOTPSlot
                        key={index}
                        index={index}
                        aria-invalid={props["aria-invalid"]}
                      />
                    ))
                    return (
                      <PreviewCell key={label + digits} label={label}>
                        <InputOTP
                          {...props}
                          aria-label={label}
                          maxLength={length}
                          expanded={expanded}
                          defaultValue={
                            state === "Empty" ? "" : state === "Partial" ? code.slice(0, 2) : code
                          }
                        >
                          <InputOTPGroup>
                            {split ? slots.slice(0, length / 2) : slots}
                          </InputOTPGroup>
                          {split && (
                            <>
                              <InputOTPSeparator />
                              <InputOTPGroup>{slots.slice(length / 2)}</InputOTPGroup>
                            </>
                          )}
                        </InputOTP>
                      </PreviewCell>
                    )
                  }),
                ),
              )}
            </PreviewGrid>
          )}
        </PreviewOptions>
      )}
    </ControlStates>
  )
}

function FieldMatrix() {
  return (
    <ControlStates>
      {(props) => (
        <PreviewOptions label="Legend" options={["legend", "label"] as const}>
          {(legend) => (
            <PreviewOptions label="Separator" options={["Plain", "With text"]}>
              {(separator) => (
                <PreviewGrid min="29rem">
                  {(["vertical", "horizontal", "responsive"] as const).map((orientation) => (
                    <PreviewCell key={orientation} label={orientation}>
                      <FieldSet className="min-w-0">
                        <FieldLegend variant={legend}>Contact details</FieldLegend>
                        <FieldGroup>
                          {[false, true].map((description) => {
                            const id = `contact-${orientation}-${description}`
                            return (
                              <Fragment key={id}>
                                {description && (
                                  <FieldSeparator>
                                    {separator === "With text" && "or"}
                                  </FieldSeparator>
                                )}
                                <Field
                                  orientation={orientation}
                                  data-disabled={props.disabled}
                                  data-invalid={props["aria-invalid"]}
                                >
                                  <FieldLabel htmlFor={id}>
                                    {description ? "Work" : "Personal"}
                                  </FieldLabel>
                                  <FieldContent className="min-w-0">
                                    <Input
                                      {...props}
                                      id={id}
                                      placeholder="Email address"
                                      aria-describedby={`${id}-hint`}
                                    />
                                    <div id={`${id}-hint`}>
                                      {description && (
                                        <FieldDescription>Use your company email.</FieldDescription>
                                      )}
                                      {props["aria-invalid"] && (
                                        <FieldError
                                          errors={
                                            description
                                              ? [
                                                  { message: "Enter an email." },
                                                  { message: "Use a work domain." },
                                                ]
                                              : [{ message: "Enter an email." }]
                                          }
                                        />
                                      )}
                                    </div>
                                  </FieldContent>
                                </Field>
                              </Fragment>
                            )
                          })}
                        </FieldGroup>
                      </FieldSet>
                    </PreviewCell>
                  ))}
                </PreviewGrid>
              )}
            </PreviewOptions>
          )}
        </PreviewOptions>
      )}
    </ControlStates>
  )
}

function MixedCheckbox({ access }: { access: Access }) {
  const [mixed, setMixed] = useState(true)
  return (
    <Checkbox
      {...access}
      aria-label="Email"
      indeterminate={mixed}
      onCheckedChange={() => setMixed(false)}
    />
  )
}

function LabelMatrix() {
  return (
    <PreviewOptions label="Control" options={["Input", "Checkbox", "Switch", "Radio"]}>
      {(control) =>
        control === "Input" ? (
          <ControlStates>
            {(props) => (
              <PreviewGrid min="13rem">
                {(["default", "row", "choice", "heading"] as const).flatMap((variant) =>
                  ["Text", "Icon + text", "Icon"].map((content) => {
                    const id = `label-demo-${variant}-${content.replaceAll(" ", "-")}`
                    return (
                      <PreviewCell label={`${variant} · ${content}`} key={id}>
                        <div className="group grid gap-2" data-disabled={props.disabled}>
                          <Label variant={variant} htmlFor={id}>
                            {content !== "Text" && <Mail className="size-4" />}
                            <span className={content === "Icon" ? "sr-only" : undefined}>
                              Email
                            </span>
                          </Label>
                          <Input id={id} {...props} placeholder="lee@example.com" />
                        </div>
                      </PreviewCell>
                    )
                  }),
                )}
              </PreviewGrid>
            )}
          </ControlStates>
        ) : (
          <ChoiceMatrix
            kind={control === "Checkbox" ? "checkbox" : control === "Radio" ? "radio" : "switch"}
            labeled
          />
        )
      }
    </PreviewOptions>
  )
}

function ChoiceMatrix({
  kind,
  labeled = false,
}: {
  kind: "checkbox" | "switch" | "radio"
  labeled?: boolean
}) {
  const variants = ["default", "row", "choice", "heading"] as const
  const sizes = kind === "switch" ? (["sm", "default"] as const) : (["default"] as const)
  return (
    <ControlStates>
      {(props) => (
        <PreviewOptions
          label="Content"
          options={
            labeled
              ? ["Text", "Icon + text", "Icon"]
              : ["Text", "Icon + text", "Icon", "Control only"]
          }
        >
          {(content) => (
            <PreviewGrid min="12rem">
              {(content === "Control only" ? (["default"] as const) : variants).flatMap((variant) =>
                sizes.flatMap((size) =>
                  (kind === "checkbox" ? ["Off", "On", "Mixed"] : ["Off", "On"]).map((state) => {
                    const label = [
                      content !== "Control only" && variant,
                      kind === "switch" && size,
                      state,
                    ]
                      .filter(Boolean)
                      .join(" · ")
                    const checked = state === "On"
                    const wrap = (control: ReactNode, name: string) =>
                      content === "Control only" ? (
                        control
                      ) : (
                        <Label variant={variant}>
                          {content !== "Text" && <Mail className="size-4" />}
                          {content !== "Icon" && name}
                          {control}
                        </Label>
                      )
                    return (
                      <PreviewCell key={label} label={label}>
                        <div className="group" data-disabled={props.disabled}>
                          {kind === "radio" ? (
                            <RadioGroup
                              {...props}
                              aria-label={label}
                              defaultValue={checked ? "Daily" : undefined}
                            >
                              {["Daily", "Weekly"].map((name) => (
                                <div key={name}>
                                  {wrap(
                                    <RadioGroupItem
                                      aria-invalid={props["aria-invalid"]}
                                      value={name}
                                      aria-label={name}
                                    />,
                                    name,
                                  )}
                                </div>
                              ))}
                            </RadioGroup>
                          ) : (
                            wrap(
                              kind === "switch" ? (
                                <Switch
                                  {...props}
                                  size={size}
                                  defaultChecked={checked}
                                  aria-label="Email"
                                />
                              ) : state === "Mixed" ? (
                                <MixedCheckbox access={props} />
                              ) : (
                                <Checkbox {...props} defaultChecked={checked} aria-label="Email" />
                              ),
                              "Email",
                            )
                          )}
                        </div>
                      </PreviewCell>
                    )
                  }),
                ),
              )}
            </PreviewGrid>
          )}
        </PreviewOptions>
      )}
    </ControlStates>
  )
}

function SliderMatrix() {
  return (
    <PreviewOptions
      label="Thumb alignment"
      options={["edge", "center", "edge-client-only"] as const}
    >
      {(thumbAlignment) => (
        <PreviewOptions label="Range collision" options={["push", "swap", "none"] as const}>
          {(thumbCollisionBehavior) => (
            <PreviewGrid min="12rem">
              {(["horizontal", "vertical"] as const).flatMap((orientation) =>
                [false, true].flatMap((disabled) =>
                  [false, true].map((range) => {
                    const label = [
                      orientation,
                      range ? "Range" : "Single",
                      disabled ? "Disabled" : "Enabled",
                    ].join(" · ")
                    return (
                      <PreviewCell key={label} label={label}>
                        <div
                          className={
                            orientation === "vertical" ? "flex h-44 justify-center py-2" : "p-2"
                          }
                        >
                          <Slider
                            aria-label={label}
                            orientation={orientation}
                            disabled={disabled}
                            thumbAlignment={thumbAlignment}
                            thumbCollisionBehavior={thumbCollisionBehavior}
                            defaultValue={range ? [25, 75] : [40]}
                          />
                        </div>
                      </PreviewCell>
                    )
                  }),
                ),
              )}
            </PreviewGrid>
          )}
        </PreviewOptions>
      )}
    </PreviewOptions>
  )
}

function TextareaMatrix() {
  return (
    <ControlStates>
      {(props) => (
        <PreviewGrid>
          {(["default", "editor"] as const).flatMap((variant) =>
            ["Empty", "Filled", "Multiline"].map((content) => {
              const label = `${variant} · ${content}`
              return (
                <PreviewCell key={label} label={label}>
                  <Textarea
                    {...props}
                    variant={variant}
                    aria-label={label}
                    rows={2}
                    placeholder="Notes"
                    defaultValue={
                      content === "Empty"
                        ? ""
                        : content === "Filled"
                          ? "Meeting notes"
                          : "Meeting notes\n• Review drafts\n• Assign owners\n• Share timeline"
                    }
                  />
                </PreviewCell>
              )
            }),
          )}
        </PreviewGrid>
      )}
    </ControlStates>
  )
}

type Placement = {
  side: "bottom" | "top" | "left" | "right" | "inline-start" | "inline-end"
  align: "start" | "center" | "end"
}

function PopupPlacement({ children }: { children: (placement: Placement) => ReactNode }) {
  return (
    <PreviewOptions
      label="Side"
      options={["bottom", "top", "left", "right", "inline-start", "inline-end"]}
    >
      {(side) => (
        <PreviewOptions label="Align" options={["start", "center", "end"]}>
          {(align) => children({ side, align })}
        </PreviewOptions>
      )}
    </PreviewOptions>
  )
}

function SelectMatrix() {
  return (
    <ControlStates>
      {({ disabled, readOnly, "aria-invalid": invalid }) => (
        <PopupPlacement>
          {(placement) => (
            <PreviewOptions label="Position" options={["Popup", "Align selected item"]}>
              {(position) => (
                <PreviewOptions label="Selection" options={["Single", "Multiple"]}>
                  {(mode) => (
                    <PreviewOptions label="Trigger" options={["Text", "Icon + text", "Icon"]}>
                      {(content) => (
                        <ValueGrid key={mode}>
                          {(size, filled, label) => (
                            <Select<string, boolean>
                              multiple={mode === "Multiple"}
                              disabled={disabled}
                              readOnly={readOnly}
                              defaultValue={
                                mode === "Multiple"
                                  ? filled
                                    ? ["Ops", "Design"]
                                    : []
                                  : filled
                                    ? "Design"
                                    : null
                              }
                            >
                              <SelectTrigger
                                size={size}
                                aria-label={`Team · ${label}`}
                                aria-invalid={invalid}
                                className={content === "Icon" ? undefined : "w-full"}
                              >
                                {content !== "Text" && <UsersRound />}
                                <SelectValue className={content === "Icon" ? "sr-only" : "min-w-0"}>
                                  {(value: string | string[] | null) => (
                                    <span className="truncate">
                                      {(Array.isArray(value) ? value.join(", ") : value) ||
                                        "Select a team"}
                                    </span>
                                  )}
                                </SelectValue>
                              </SelectTrigger>
                              <SelectContent
                                {...placement}
                                alignItemWithTrigger={position === "Align selected item"}
                              >
                                <SelectGroup>
                                  <SelectLabel>Teams</SelectLabel>
                                  <SelectItem value="Design">Design</SelectItem>
                                  <SelectItem value="Ops">Ops</SelectItem>
                                  <SelectSeparator />
                                  <SelectItem value="Sales" disabled>
                                    Sales
                                  </SelectItem>
                                </SelectGroup>
                              </SelectContent>
                            </Select>
                          )}
                        </ValueGrid>
                      )}
                    </PreviewOptions>
                  )}
                </PreviewOptions>
              )}
            </PreviewOptions>
          )}
        </PopupPlacement>
      )}
    </ControlStates>
  )
}

function NativeSelectMatrix() {
  return (
    <ControlStates allowReadOnly={false}>
      {({ disabled, "aria-invalid": invalid }) => (
        <PreviewOptions label="Options" options={["Flat", "Grouped"]}>
          {(grouping) => {
            const choices = (
              <>
                <NativeSelectOption value="design">Design</NativeSelectOption>
                <NativeSelectOption value="ops">Ops</NativeSelectOption>
                <NativeSelectOption value="sales" disabled>
                  Sales
                </NativeSelectOption>
              </>
            )
            return (
              <ValueGrid>
                {(size, filled, label) => (
                  <NativeSelect
                    size={size}
                    aria-invalid={invalid}
                    disabled={disabled}
                    aria-label={label}
                    defaultValue={filled ? "design" : ""}
                  >
                    <NativeSelectOption value="">Select a team</NativeSelectOption>
                    {grouping === "Flat" ? (
                      choices
                    ) : (
                      <NativeSelectOptGroup label="Teams">{choices}</NativeSelectOptGroup>
                    )}
                  </NativeSelect>
                )}
              </ValueGrid>
            )
          }}
        </PreviewOptions>
      )}
    </ControlStates>
  )
}

function FrameworkPicker({
  access: { disabled, readOnly, "aria-invalid": invalid },
  placement,
  filled,
  label,
  size,
  chips,
  showClear,
  showTrigger,
}: {
  access: Access
  placement: Placement
  filled: boolean
  label: string
  size?: FieldSize
  chips?: boolean
  showClear: boolean
  showTrigger: boolean
}) {
  const anchor = useComboboxAnchor()
  const input = { disabled, showClear, showTrigger, "aria-label": label, "aria-invalid": invalid }
  return (
    <Combobox<string, boolean>
      items={FRAMEWORKS}
      disabled={disabled}
      readOnly={readOnly}
      multiple={!!chips}
      defaultValue={chips ? (filled ? ["Vite", "Astro"] : []) : filled ? "Vite" : null}
    >
      {chips ? (
        <ComboboxChips ref={anchor}>
          <ComboboxValue>
            {(values: string[]) =>
              values.map((value) => (
                <ComboboxChip key={value} showRemove={showClear}>
                  {value}
                </ComboboxChip>
              ))
            }
          </ComboboxValue>
          <ComboboxChipsInput aria-label={label} aria-invalid={invalid} placeholder="Find..." />
          {showTrigger && <ComboboxTrigger aria-label="Show frameworks" />}
        </ComboboxChips>
      ) : size ? (
        <ComboboxTrigger size={size} className="w-full" aria-label={label} aria-invalid={invalid}>
          <ComboboxValue placeholder="Framework" />
        </ComboboxTrigger>
      ) : (
        <ComboboxInput {...input} placeholder="Framework" />
      )}
      <ComboboxContent {...placement} anchor={chips ? anchor : undefined}>
        {size && <ComboboxInput {...input} placeholder="Search" />}
        <ComboboxEmpty>No framework found.</ComboboxEmpty>
        <ComboboxList>
          {(item: string) => (
            <ComboboxItem key={item} value={item} disabled={item === "Remix"}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}

function ComboboxMatrix() {
  return (
    <ControlStates>
      {(access) => (
        <PopupPlacement>
          {(placement) => (
            <PreviewOptions label="Search" options={["Inline", "Popup", "Chips"]}>
              {(search) => (
                <PreviewOptions label="Actions" options={["Trigger", "Clear", "Both", "Neither"]}>
                  {(actions) => {
                    const props = {
                      access,
                      placement,
                      showClear: actions === "Both" || actions === "Clear",
                      showTrigger: actions === "Both" || actions === "Trigger",
                    }
                    return search === "Popup" ? (
                      <ValueGrid>
                        {(size, filled, label) => (
                          <FrameworkPicker {...props} size={size} filled={filled} label={label} />
                        )}
                      </ValueGrid>
                    ) : (
                      <PreviewGrid>
                        {[false, true].map((filled) => {
                          const label = filled ? "Filled" : "Empty"
                          return (
                            <PreviewCell key={search + label} label={label}>
                              <FrameworkPicker
                                {...props}
                                chips={search === "Chips"}
                                filled={filled}
                                label={label}
                              />
                            </PreviewCell>
                          )
                        })}
                      </PreviewGrid>
                    )
                  }}
                </PreviewOptions>
              )}
            </PreviewOptions>
          )}
        </PopupPlacement>
      )}
    </ControlStates>
  )
}

export const formsItems: ShowcaseItem[] = [
  {
    id: "checkbox",
    combinations: () => <ChoiceMatrix kind="checkbox" />,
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
              <MixedCheckbox access={{ disabled: false, readOnly: false, "aria-invalid": false }} />
              <span>Mixed</span>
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
    combinations: () => <ComboboxMatrix />,
    title: "Combobox",
    category: "forms",
    variants: [
      { label: "Inline search", render: () => <ComboboxDemo /> },
      { label: "Search in popup", render: () => <ComboboxDemo popupSearch /> },
    ],
  },
  {
    id: "field",
    combinations: () => <FieldMatrix />,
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
    combinations: () => <InputMatrix />,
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
    combinations: () => <InputGroupMatrix />,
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
    combinations: () => <OtpMatrix />,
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
    combinations: () => <LabelMatrix />,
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
    combinations: () => <NativeSelectMatrix />,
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
    combinations: () => <ChoiceMatrix kind="radio" />,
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
    combinations: () => <SelectMatrix />,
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
    combinations: () => <SliderMatrix />,
    title: "Slider",
    category: "forms",
    render: () => <SliderDemo />,
  },
  {
    id: "switch",
    combinations: () => <ChoiceMatrix kind="switch" />,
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
    combinations: () => <TextareaMatrix />,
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
