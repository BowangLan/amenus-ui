import { useState, type ComponentProps, type ReactNode } from "react"
import {
  AlignLeft,
  AlignRight,
  ArrowUp,
  Check,
  CircleCheck,
  Copy,
  Heart,
  Plus,
  Star,
  Timer,
  TriangleAlert,
  UsersRound,
} from "@amenus/ui/lib/icons"
import {
  Avatar,
  AvatarButton,
  AvatarDetails,
  AvatarImage,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
} from "@amenus/ui/components/avatar"
import { Badge } from "@amenus/ui/components/badge"
import { Button, InlineButton, PickerButton, SwatchButton } from "@amenus/ui/components/button"
import {
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
} from "@amenus/ui/components/button-group"
import { DirectionProvider, useDirection } from "@amenus/ui/components/direction"
import { Kbd, KbdGroup, KbdHint } from "@amenus/ui/components/kbd"
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@amenus/ui/components/popover"
import { Separator } from "@amenus/ui/components/separator"
import { StatusBadge } from "@amenus/ui/components/status-badge"
import { Toggle } from "@amenus/ui/components/toggle"
import { ToggleGroup, ToggleGroupItem } from "@amenus/ui/components/toggle-group"
import { controlSizes, surfaceVariants } from "@amenus/ui/system/recipes/hooks"

import { Table, TableBody, TableCaption, TableCell, TableRow } from "@amenus/ui/components/table"
import { PreviewGrid, PreviewCell, PreviewOptions } from "./preview-matrix"
import type { ShowcaseItem } from "./showcase-card"

const buttonSizes = Object.keys(controlSizes) as (keyof typeof controlSizes)[]
const buttonVariants = Object.keys(
  surfaceVariants.variant,
) as (keyof typeof surfaceVariants.variant)[]

const iconSizes = { xs: "icon-xs", sm: "icon-sm", default: "icon", lg: "icon-lg" } as const

function ButtonMatrix({
  options = {},
  trailing = false,
  useAlias = false,
}: {
  options?: Pick<
    ComponentProps<typeof Button>,
    "intent" | "radiusRole" | "disabled" | "aria-invalid"
  >
  trailing?: boolean
  useAlias?: boolean
}) {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,18rem),1fr))] gap-8">
      {buttonVariants.map((variant) => (
        <table key={variant} className="w-full text-center">
          <caption className="mb-2 text-start font-mono text-sm font-medium">{variant}</caption>
          <thead className="text-muted-foreground text-xs">
            <tr className="border-b [&>th]:pb-2 [&>th]:font-medium">
              <th scope="col" className="text-start">
                Size
              </th>
              <th scope="col">Text</th>
              <th scope="col">{trailing ? "Text + icon" : "Icon + text"}</th>
              <th scope="col">Icon</th>
            </tr>
          </thead>
          <tbody>
            {buttonSizes.map((size) => (
              <tr key={size} className="[&>td]:pt-3">
                <th
                  scope="row"
                  className="text-muted-foreground pt-3 text-start font-mono text-xs font-normal"
                >
                  {size}
                </th>
                <td>
                  <Button {...options} variant={variant} size={size}>
                    Add
                  </Button>
                </td>
                <td>
                  <Button {...options} variant={variant} size={size}>
                    {content(trailing ? "Text + icon" : "Icon + text", "Add")}
                  </Button>
                </td>
                <td>
                  <Button
                    {...options}
                    variant={variant}
                    size={useAlias ? iconSizes[size] : size}
                    iconOnly={!useAlias}
                    aria-label={`Add (${variant}, ${size})`}
                  >
                    <Plus />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ))}
    </div>
  )
}

function DirectionBox({ label }: { label: string }) {
  const dir = useDirection()
  return (
    <div
      dir={dir}
      className="flex items-center justify-between gap-4 rounded-lg border px-4 py-3 text-sm"
    >
      <span>{label}</span>
      <Badge variant="outline">{dir.toUpperCase()}</Badge>
    </div>
  )
}

const intentOptions = [
  "Automatic",
  ...(Object.keys(surfaceVariants.intent) as (keyof typeof surfaceVariants.intent)[]),
] as const
const toggleVariants = ["default", "outline", "favorite", "star"] as const
const contentOptions = ["Text", "Icon + text", "Text + icon", "Icon"] as const
const orientations = ["horizontal", "vertical"] as const
type Content = (typeof contentOptions)[number]
type Intent = keyof typeof surfaceVariants.intent

function content(mode: Content, label: string, Icon = Plus) {
  return (
    <>
      {mode === "Icon + text" && <Icon data-icon="inline-start" />}
      {mode === "Icon" ? <Icon /> : label}
      {mode === "Text + icon" && <Icon data-icon="inline-end" />}
    </>
  )
}

function IntentOptions({ children }: { children: (intent?: Intent) => ReactNode }) {
  return (
    <PreviewOptions label="Intent" options={intentOptions}>
      {(intent) => children(intent === "Automatic" ? undefined : intent)}
    </PreviewOptions>
  )
}

function ActionOptions({
  children,
}: {
  children: (
    props: Pick<
      ComponentProps<typeof Button>,
      "intent" | "disabled" | "aria-invalid" | "radiusRole"
    >,
  ) => ReactNode
}) {
  return (
    <IntentOptions>
      {(intent) => (
        <PreviewOptions label="Corners" options={["Automatic", "action", "picker"]}>
          {(radius) => (
            <PreviewOptions
              label="State"
              options={["Enabled", "Disabled", "Invalid", "Disabled invalid"]}
            >
              {(state) =>
                children({
                  intent,
                  radiusRole: radius === "Automatic" ? undefined : radius,
                  disabled: state.startsWith("Disabled"),
                  "aria-invalid": state.toLowerCase().includes("invalid"),
                })
              }
            </PreviewOptions>
          )}
        </PreviewOptions>
      )}
    </IntentOptions>
  )
}

function BadgeMatrix() {
  return (
    <PreviewOptions label="State" options={["Default", "Invalid"]}>
      {(state) => (
        <PreviewGrid min="19rem">
          {buttonVariants.map((variant) => (
            <PreviewCell key={variant} label={variant}>
              <div className="grid gap-3">
                {intentOptions.map((intent) => (
                  <div key={intent} className="flex flex-wrap items-center gap-2">
                    <span className="text-muted-foreground w-16 text-xs">{intent}</span>
                    {contentOptions.map((mode) => (
                      <Badge
                        key={mode}
                        variant={variant}
                        intent={intent === "Automatic" ? undefined : intent}
                        aria-invalid={state === "Invalid"}
                      >
                        {content(mode, "New", Star)}
                        {mode === "Icon" && <span className="sr-only">New</span>}
                      </Badge>
                    ))}
                    <Badge
                      variant={variant}
                      intent={intent === "Automatic" ? undefined : intent}
                      aria-invalid={state === "Invalid"}
                    >
                      24
                    </Badge>
                  </div>
                ))}
              </div>
            </PreviewCell>
          ))}
        </PreviewGrid>
      )}
    </PreviewOptions>
  )
}

function StatusMatrix() {
  const examples = [
    { tone: "neutral", label: "Pending", Icon: Timer },
    { tone: "success", label: "Paid", Icon: CircleCheck },
    { tone: "warning", label: "Overdue", Icon: TriangleAlert },
  ] as const
  return (
    <PreviewGrid>
      {examples.map(({ tone, label, Icon }) => {
        const badges = (
          <div className="flex flex-wrap items-center gap-2">
            {contentOptions.map((mode) => (
              <StatusBadge key={mode} tone={tone} className="[&>svg]:size-3">
                {content(mode, label, Icon)}
                {mode === "Icon" && <span className="sr-only">{label}</span>}
              </StatusBadge>
            ))}
          </div>
        )
        return (
          <PreviewCell key={tone} label={tone}>
            {badges}
            <Table aria-label={`${tone} in a table`}>
              <TableBody>
                <TableRow>
                  <TableCell>{badges}</TableCell>
                </TableRow>
              </TableBody>
              <TableCaption>Compact table cell</TableCaption>
            </Table>
          </PreviewCell>
        )
      })}
    </PreviewGrid>
  )
}

// A self-contained image keeps the loaded state available offline.
const sunset =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="#f8996e"/><circle cx="26" cy="15" r="8" fill="#fff2ae"/><path d="M0 14L40 35V40H0" fill="#784365"/><path d="M0 35L40 19V40H0" fill="#39385a"/></svg>',
  )

function ProfilePreview({ children, name }: { children: ReactNode; name: string }) {
  const [expanded, setExpanded] = useState(false)
  return (
    <AvatarButton aria-pressed={expanded} onClick={() => setExpanded(!expanded)}>
      {children}
      <AvatarDetails name={name} description={expanded ? "Design team" : "Member"} />
    </AvatarButton>
  )
}

function AvatarMatrix() {
  return (
    <PreviewOptions label="Layout" options={["Single", "Group", "Count", "Group icon", "Profile"]}>
      {(layout) => (
        <PreviewGrid min="16rem">
          {(["sm", "default", "lg"] as const).map((size) => (
            <PreviewCell key={size} label={size}>
              <div className="grid gap-4">
                {["No badge", "Dot", "Check", "Online", "Online check"].map((status) => {
                  const avatars = ["AM", "BK", "CN", "DL", "Image"].map((name, i) => {
                    const avatar = (
                      <Avatar key={name} size={size}>
                        {name === "Image" && <AvatarImage alt="Sunset" src={sunset} />}
                        <AvatarFallback colorIndex={i > 0 && i < 4 ? i - 1 : undefined}>
                          {name === "Image" ? "SS" : name}
                        </AvatarFallback>
                        {status !== "No badge" && (
                          <AvatarBadge online={status.startsWith("Online")}>
                            {status.toLowerCase().includes("check") && <Check />}
                            <span className="sr-only">{status}</span>
                          </AvatarBadge>
                        )}
                      </Avatar>
                    )
                    return layout === "Profile" ? (
                      <ProfilePreview key={name} name={name}>
                        {avatar}
                      </ProfilePreview>
                    ) : (
                      avatar
                    )
                  })
                  return (
                    <div key={status} className="grid gap-2">
                      <span className="text-muted-foreground text-xs">{status}</span>
                      {layout === "Single" || layout === "Profile" ? (
                        <div className="flex flex-wrap items-center gap-2">{avatars}</div>
                      ) : (
                        <AvatarGroup>
                          {avatars}
                          {layout === "Count" && <AvatarGroupCount>+4</AvatarGroupCount>}
                          {layout === "Group icon" && (
                            <AvatarGroupCount>
                              <UsersRound aria-label="More members" />
                            </AvatarGroupCount>
                          )}
                        </AvatarGroup>
                      )}
                    </div>
                  )
                })}
              </div>
            </PreviewCell>
          ))}
        </PreviewGrid>
      )}
    </PreviewOptions>
  )
}

function GroupMatrix() {
  return (
    <ActionOptions>
      {(props) => (
        <PreviewOptions label="Variant" options={buttonVariants}>
          {(variant) => (
            <PreviewOptions label="Content" options={contentOptions}>
              {(mode) => (
                <PreviewOptions label="Label" options={["None", "Text", "Icon + text", "Icon"]}>
                  {(label) => (
                    <PreviewGrid min="17rem">
                      {orientations.flatMap((orientation) =>
                        [false, true].map((divided) => (
                          <PreviewCell
                            key={orientation + divided}
                            label={`${orientation} · ${divided ? "separator" : "joined"}`}
                          >
                            <div className="grid gap-4">
                              {buttonSizes.map((size) => (
                                <div key={size} className="flex flex-wrap items-center gap-2">
                                  <span className="text-muted-foreground w-12 font-mono text-xs">
                                    {size}
                                  </span>
                                  <ButtonGroup
                                    orientation={orientation}
                                    aria-label={`Actions, ${size}`}
                                  >
                                    {label !== "None" && (
                                      <ButtonGroupText>
                                        {content(label, "List", Star)}
                                        {label === "Icon" && <span className="sr-only">List</span>}
                                      </ButtonGroupText>
                                    )}
                                    <Button
                                      {...props}
                                      variant={variant}
                                      size={size}
                                      iconOnly={mode === "Icon"}
                                      aria-label="Add"
                                    >
                                      {content(mode, "Add")}
                                    </Button>
                                    {divided && (
                                      <ButtonGroupSeparator
                                        orientation={
                                          orientation === "vertical" ? "horizontal" : "vertical"
                                        }
                                      />
                                    )}
                                    <Button
                                      {...props}
                                      variant={variant}
                                      size={size}
                                      iconOnly={mode === "Icon"}
                                      aria-label="Copy"
                                    >
                                      {content(mode, "Copy", Copy)}
                                    </Button>
                                  </ButtonGroup>
                                </div>
                              ))}
                            </div>
                          </PreviewCell>
                        )),
                      )}
                    </PreviewGrid>
                  )}
                </PreviewOptions>
              )}
            </PreviewOptions>
          )}
        </PreviewOptions>
      )}
    </ActionOptions>
  )
}

function ToggleMatrix() {
  return (
    <IntentOptions>
      {(intent) => (
        <PreviewOptions
          label="State"
          options={["Enabled", "Disabled", "Invalid", "Disabled invalid"]}
        >
          {(state) => (
            <PreviewGrid min="19rem">
              {toggleVariants.flatMap((variant) =>
                [false, true].map((pressed) => (
                  <PreviewCell
                    key={variant + pressed}
                    label={`${variant} · starts ${pressed ? "pressed" : "unpressed"}`}
                  >
                    <div className="grid gap-3">
                      {buttonSizes.map((size) => (
                        <div key={size} className="flex flex-wrap items-center gap-2">
                          <span className="text-muted-foreground w-12 font-mono text-xs">
                            {size}
                          </span>
                          {contentOptions.map((mode) => (
                            <Toggle
                              key={mode}
                              size={size}
                              variant={variant}
                              intent={intent}
                              iconOnly={mode === "Icon"}
                              defaultPressed={pressed}
                              aria-label={`Save (${size}, ${mode})`}
                              aria-invalid={state.toLowerCase().includes("invalid")}
                              disabled={state.startsWith("Disabled")}
                            >
                              {content(mode, "Save", variant === "favorite" ? Heart : Star)}
                            </Toggle>
                          ))}
                        </div>
                      ))}
                    </div>
                  </PreviewCell>
                )),
              )}
            </PreviewGrid>
          )}
        </PreviewOptions>
      )}
    </IntentOptions>
  )
}

// ToggleGroup uses orientation for its edges but leaves Base UI's focus axis horizontal.
function moveVerticalFocus(event: React.KeyboardEvent<HTMLDivElement>) {
  if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return
  const items = Array.from(
    event.currentTarget.querySelectorAll<HTMLButtonElement>(
      'button:enabled:not([aria-disabled="true"])',
    ),
  )
  const current = items.findIndex((item) => item === event.target)
  if (current < 0) return
  event.preventDefault()
  const step = event.key === "ArrowDown" ? 1 : -1
  items[(current + step + items.length) % items.length]?.focus()
}

function ToggleGroupMatrix() {
  return (
    <IntentOptions>
      {(intent) => (
        <PreviewOptions label="Content" options={contentOptions}>
          {(mode) => (
            <PreviewOptions label="Selection" options={["Single", "Multiple"]}>
              {(selection) => (
                <PreviewOptions
                  label="Initial selection"
                  options={
                    selection === "Multiple"
                      ? ["Left", "Right", "Both", "Neither"]
                      : ["Left", "Right", "Neither"]
                  }
                >
                  {(initial) => (
                    <PreviewOptions
                      label="State"
                      options={["Enabled", "Disabled", "First disabled", "Second disabled"]}
                    >
                      {(state) => (
                        <PreviewOptions label="Layout" options={["Horizontal", "Vertical"]}>
                          {(direction) => (
                            <PreviewGrid min="14rem">
                              {toggleVariants.flatMap((variant) =>
                                [0, 2].map((spacing) => (
                                  <PreviewCell
                                    key={variant + spacing}
                                    label={`${variant} · ${spacing ? "spaced" : "joined"}`}
                                  >
                                    <div className="grid gap-3">
                                      {buttonSizes.map((size) => (
                                        <div
                                          key={size}
                                          className="flex flex-wrap items-center gap-2"
                                        >
                                          <span className="text-muted-foreground w-12 font-mono text-xs">
                                            {size}
                                          </span>
                                          <ToggleGroup
                                            key={selection + initial}
                                            className={
                                              direction === "Vertical"
                                                ? "flex-col! items-stretch!"
                                                : undefined
                                            }
                                            onKeyDown={
                                              direction === "Vertical"
                                                ? moveVerticalFocus
                                                : undefined
                                            }
                                            variant={variant}
                                            size={size}
                                            spacing={spacing}
                                            intent={intent}
                                            multiple={selection === "Multiple"}
                                            disabled={state === "Disabled"}
                                            orientation={
                                              direction === "Horizontal" ? "horizontal" : "vertical"
                                            }
                                            defaultValue={
                                              initial === "Both"
                                                ? ["left", "right"]
                                                : initial === "Neither"
                                                  ? []
                                                  : [initial.toLowerCase()]
                                            }
                                            iconOnly={mode === "Icon"}
                                            aria-label={`Alignment, ${size}`}
                                          >
                                            <ToggleGroupItem
                                              value="left"
                                              disabled={state === "First disabled"}
                                              aria-label="Left"
                                            >
                                              {content(mode, "Left", AlignLeft)}
                                            </ToggleGroupItem>
                                            <ToggleGroupItem
                                              value="right"
                                              disabled={state === "Second disabled"}
                                              aria-label="Right"
                                            >
                                              {content(mode, "Right", AlignRight)}
                                            </ToggleGroupItem>
                                          </ToggleGroup>
                                        </div>
                                      ))}
                                    </div>
                                  </PreviewCell>
                                )),
                              )}
                            </PreviewGrid>
                          )}
                        </PreviewOptions>
                      )}
                    </PreviewOptions>
                  )}
                </PreviewOptions>
              )}
            </PreviewOptions>
          )}
        </PreviewOptions>
      )}
    </IntentOptions>
  )
}

function DirectionMatrix() {
  return (
    <PreviewGrid>
      {(["ltr", "rtl"] as const).flatMap((outer) =>
        (["ltr", "rtl"] as const).map((inner) => (
          <PreviewCell key={outer + inner} label={`${outer} · nested ${inner}`}>
            <DirectionProvider direction={outer}>
              <DirectionBox label={outer === "ltr" ? "Workspace" : "مساحة العمل"} />
              <div dir={outer} className="mt-2 ps-5">
                <DirectionProvider direction={inner}>
                  <DirectionBox label={inner === "ltr" ? "Settings" : "الإعدادات"} />
                </DirectionProvider>
              </div>
            </DirectionProvider>
          </PreviewCell>
        )),
      )}
    </PreviewGrid>
  )
}

function KeyMatrix() {
  return (
    <PreviewGrid min="12rem">
      {contentOptions.map((mode) => {
        const key = (
          <Kbd>
            {content(mode, "Up", ArrowUp)}
            {mode === "Icon" && <span className="sr-only">Up</span>}
          </Kbd>
        )
        const chord = (
          <KbdGroup>
            <Kbd>Shift</Kbd>
            {key}
          </KbdGroup>
        )
        return (
          <PreviewCell key={mode} label={mode}>
            <div className="grid justify-items-start gap-3">
              {key}
              {chord}
              <KbdHint>{key} Move up</KbdHint>
              <KbdHint>{chord} Extend selection</KbdHint>
            </div>
          </PreviewCell>
        )
      })}
    </PreviewGrid>
  )
}

function SeparatorMatrix() {
  return (
    <PreviewGrid min="12rem">
      {orientations.flatMap((orientation) =>
        contentOptions.map((mode) => (
          <PreviewCell key={orientation + mode} label={`${orientation} · ${mode}`}>
            <div
              className={`flex gap-3 text-sm [&_svg]:size-4 ${orientation === "horizontal" ? "flex-col" : "items-center"}`}
            >
              <span className="flex items-center gap-1">
                {content(mode, "Add")}
                {mode === "Icon" && <span className="sr-only">Add</span>}
              </span>
              <Separator orientation={orientation} />
              <span className="flex items-center gap-1">
                {content(mode, "Copy", Copy)}
                {mode === "Icon" && <span className="sr-only">Copy</span>}
              </span>
            </div>
          </PreviewCell>
        )),
      )}
    </PreviewGrid>
  )
}

function TeamPicker({
  size,
  mode,
  disabled,
  invalid,
  empty = false,
}: {
  size: keyof typeof controlSizes
  mode: Content
  disabled: boolean
  invalid: boolean
  empty?: boolean
}) {
  const [team, setTeam] = useState(empty ? "" : "Design")
  const [open, setOpen] = useState(false)
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        disabled={disabled}
        aria-invalid={invalid}
        aria-label={team ? `Team, ${team}` : "Choose a team"}
        render={<PickerButton size={size} placeholder={team ? undefined : "Choose a team"} />}
      >
        {content(mode, team, UsersRound)}
      </PopoverTrigger>
      <PopoverContent align="start">
        <PopoverTitle>Choose a team</PopoverTitle>
        {["Design", "Engineering", "Support"].map((option) => (
          <Button
            key={option}
            variant={team === option ? "secondary" : "ghost"}
            aria-pressed={team === option}
            onClick={() => {
              setTeam(option)
              setOpen(false)
            }}
          >
            {option}
          </Button>
        ))}
      </PopoverContent>
    </Popover>
  )
}

function ButtonCompositions() {
  const [copied, setCopied] = useState("")
  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(`Copied ${value}`)
    } catch {
      setCopied(`Could not copy ${value}`)
    }
  }
  return (
    <PreviewOptions
      label="State"
      options={["Enabled", "Disabled", "Invalid picker", "Disabled invalid picker"]}
    >
      {(state) => {
        const disabled = state.startsWith("Disabled")
        const invalid = state.endsWith("picker")
        return (
          <PreviewGrid>
            {buttonSizes.map((size) => (
              <PreviewCell key={size} label={`Picker · ${size}`}>
                <div className="grid gap-2">
                  {contentOptions.map((mode) => (
                    <TeamPicker
                      key={mode}
                      size={size}
                      disabled={disabled}
                      invalid={invalid}
                      mode={mode}
                    />
                  ))}
                  <TeamPicker size={size} disabled={disabled} invalid={invalid} mode="Text" empty />
                  <TeamPicker
                    size={size}
                    disabled={disabled}
                    invalid={invalid}
                    mode="Icon + text"
                    empty
                  />
                </div>
              </PreviewCell>
            ))}
            <PreviewCell label="Inline actions">
              <div className="flex flex-wrap items-center gap-4 text-sm">
                {contentOptions.map((mode) => (
                  <InlineButton
                    key={mode}
                    disabled={disabled}
                    aria-label="Copy"
                    onClick={() => copy("Amenus UI")}
                    className="inline-flex items-center gap-1 [&>svg]:size-4"
                  >
                    {content(mode, "Copy", Copy)}
                  </InlineButton>
                ))}
              </div>
            </PreviewCell>
            <PreviewCell label="Swatches · light and dark">
              <div className="flex">
                {["#FCE7AB", "#BEDCFD", "#253C6A", "#201B30"].map((color) => (
                  <SwatchButton
                    key={color}
                    color={color}
                    disabled={disabled}
                    aria-label={`Copy ${color}`}
                    onClick={() => copy(color)}
                  >
                    <Copy />
                  </SwatchButton>
                ))}
              </div>
              <span className="text-xs" role="status">
                {copied}
              </span>
            </PreviewCell>
          </PreviewGrid>
        )
      }}
    </PreviewOptions>
  )
}

export const foundationsItems: ShowcaseItem[] = [
  {
    id: "status-badge",
    combinations: StatusMatrix,
    title: "Status Badge",
    category: "foundations",
    status: "published",
    variants: [
      {
        label: "Tones",
        render: () => (
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge tone="neutral">Neutral</StatusBadge>
            <StatusBadge tone="success">Success</StatusBadge>
            <StatusBadge tone="warning">Warning</StatusBadge>
          </div>
        ),
      },
    ],
  },
  {
    id: "avatar",
    combinations: AvatarMatrix,
    title: "Avatar",
    category: "foundations",
    variants: [
      {
        label: "Sizes",
        render: () => (
          <div className="flex flex-wrap items-center gap-4">
            <Avatar size="sm">
              <AvatarFallback>SM</AvatarFallback>
            </Avatar>
            <Avatar size="default">
              <AvatarFallback>MD</AvatarFallback>
            </Avatar>
            <Avatar size="lg">
              <AvatarFallback>LG</AvatarFallback>
            </Avatar>
          </div>
        ),
      },
      {
        label: "With badge",
        render: () => (
          <div className="flex flex-wrap items-center gap-4">
            <Avatar size="sm">
              <AvatarFallback>SM</AvatarFallback>
              <AvatarBadge className="bg-emerald-500" />
            </Avatar>
            <Avatar>
              <AvatarFallback>AM</AvatarFallback>
              <AvatarBadge className="bg-emerald-500" />
            </Avatar>
            <Avatar size="lg">
              <AvatarFallback>LG</AvatarFallback>
              <AvatarBadge className="bg-amber-500" />
            </Avatar>
          </div>
        ),
      },
      {
        label: "Group",
        render: () => (
          <AvatarGroup>
            <Avatar>
              <AvatarFallback>AL</AvatarFallback>
            </Avatar>
            <Avatar>
              <AvatarFallback>BK</AvatarFallback>
            </Avatar>
            <Avatar>
              <AvatarFallback>CN</AvatarFallback>
            </Avatar>
            <AvatarGroupCount>+4</AvatarGroupCount>
          </AvatarGroup>
        ),
      },
    ],
  },
  {
    id: "badge",
    combinations: BadgeMatrix,
    title: "Badge",
    category: "foundations",
    variants: [
      {
        label: "Variants",
        render: () => (
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="default">Default</Badge>
            <Badge variant="secondary">Secondary</Badge>
            <Badge variant="outline">Outline</Badge>
            <Badge variant="destructive">Destructive</Badge>
            <Badge variant="ghost">Ghost</Badge>
            <Badge variant="link">Link</Badge>
            <Badge variant="soft" intent="success">
              Completed
            </Badge>
            <Badge variant="outline" intent="warning">
              Needs review
            </Badge>
          </div>
        ),
      },
    ],
  },
  {
    id: "button",
    combinations: ButtonCompositions,
    title: "Button",
    category: "foundations",
    variants: [
      {
        label: "Variants and sizes",
        render: (detail) =>
          detail ? (
            <ActionOptions>
              {(options) => (
                <PreviewOptions label="Icon position" options={["Leading", "Trailing"]}>
                  {(position) => (
                    <PreviewOptions
                      label="Square buttons"
                      options={["iconOnly", "icon size aliases"]}
                    >
                      {(sizing) => (
                        <ButtonMatrix
                          options={options}
                          trailing={position === "Trailing"}
                          useAlias={sizing !== "iconOnly"}
                        />
                      )}
                    </PreviewOptions>
                  )}
                </PreviewOptions>
              )}
            </ActionOptions>
          ) : (
            <ButtonMatrix />
          ),
      },
      {
        label: "Small outline with icon",
        render: () => (
          <Button variant="outline" size="sm">
            <Copy />
            Copy palette
          </Button>
        ),
      },
      {
        label: "Corner roles",
        render: () => (
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" radiusRole="action">
              Save view
            </Button>
            <Button variant="outline" radiusRole="picker">
              Choose view
            </Button>
          </div>
        ),
      },
      {
        label: "Intent and emphasis",
        render: () => (
          <div className="flex flex-wrap items-center gap-2">
            <Button intent="accent" variant="solid">
              Create
            </Button>
            <Button intent="danger" variant="outline">
              Remove
            </Button>
            <Button intent="danger" variant="soft">
              Discard
            </Button>
            <Button intent="danger" variant="solid">
              Delete
            </Button>
          </div>
        ),
      },
      {
        label: "Disabled",
        render: () => (
          <div className="flex flex-wrap items-center gap-2">
            <Button disabled>Default</Button>
            <Button variant="secondary" disabled>
              Secondary
            </Button>
            <Button variant="outline" disabled>
              Outline
            </Button>
            <Button variant="destructive" disabled>
              Destructive
            </Button>
          </div>
        ),
      },
    ],
  },
  {
    id: "button-group",
    combinations: GroupMatrix,
    title: "Button Group",
    category: "foundations",
    variants: [
      {
        label: "Horizontal",
        render: () => (
          <ButtonGroup orientation="horizontal">
            <Button variant="outline" size="sm">
              Archive
            </Button>
            <ButtonGroupSeparator />
            <Button variant="outline" size="sm">
              Report
            </Button>
            <ButtonGroupSeparator />
            <Button variant="outline" size="sm">
              Snooze
            </Button>
          </ButtonGroup>
        ),
      },
      {
        label: "Vertical",
        render: () => (
          <ButtonGroup orientation="vertical">
            <Button variant="outline" size="sm">
              Zoom in
            </Button>
            <ButtonGroupSeparator orientation="horizontal" />
            <Button variant="outline" size="sm">
              Reset
            </Button>
            <ButtonGroupSeparator orientation="horizontal" />
            <Button variant="outline" size="sm">
              Zoom out
            </Button>
          </ButtonGroup>
        ),
      },
      {
        label: "With label",
        render: () => (
          <ButtonGroup aria-label="Export format">
            <ButtonGroupText>Export</ButtonGroupText>
            <Button variant="outline">CSV</Button>
            <Button variant="outline">PDF</Button>
          </ButtonGroup>
        ),
      },
    ],
  },
  {
    id: "direction",
    combinations: DirectionMatrix,
    title: "Direction",
    category: "foundations",
    variants: [
      {
        label: "LTR & RTL",
        render: () => (
          <div className="grid gap-3 sm:grid-cols-2">
            <DirectionProvider direction="ltr">
              <DirectionBox label="Left-to-right content" />
            </DirectionProvider>
            <DirectionProvider direction="rtl">
              <DirectionBox label="محتوى من اليمين إلى اليسار" />
            </DirectionProvider>
          </div>
        ),
      },
    ],
  },
  {
    id: "kbd",
    combinations: KeyMatrix,
    title: "Kbd",
    category: "foundations",
    variants: [
      {
        label: "Single & Groups",
        render: () => (
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <Kbd>Esc</Kbd>
            <Kbd>Enter</Kbd>
            <KbdGroup>
              <Kbd>⌘</Kbd>
              <Kbd>K</Kbd>
            </KbdGroup>
            <KbdGroup>
              <Kbd>⇧</Kbd>
              <Kbd>⌘</Kbd>
              <Kbd>P</Kbd>
            </KbdGroup>
          </div>
        ),
      },
    ],
  },
  {
    id: "separator",
    combinations: SeparatorMatrix,
    title: "Separator",
    category: "foundations",
    variants: [
      {
        label: "Horizontal",
        render: () => (
          <div className="space-y-3 text-sm">
            <p className="font-medium">Section A</p>
            <Separator />
            <p className="text-muted-foreground">Section B</p>
          </div>
        ),
      },
      {
        label: "Vertical",
        render: () => (
          <div className="flex h-5 items-center gap-3 text-sm">
            <span>Overview</span>
            <Separator orientation="vertical" />
            <span>Variants</span>
            <Separator orientation="vertical" />
            <span>Tokens</span>
          </div>
        ),
      },
    ],
  },
  {
    id: "toggle",
    combinations: ToggleMatrix,
    title: "Toggle",
    category: "foundations",
    variants: [
      {
        label: "Variants",
        render: () => (
          <div className="flex flex-wrap items-center gap-2">
            <Toggle variant="default" aria-label="Default toggle">
              Default
            </Toggle>
            <Toggle variant="default" defaultPressed aria-label="Default pressed">
              Pressed
            </Toggle>
            <Toggle variant="outline" aria-label="Outline toggle">
              Outline
            </Toggle>
            <Toggle variant="outline" defaultPressed aria-label="Outline pressed">
              Outline Pressed
            </Toggle>
            <Toggle variant="outline" disabled aria-label="Disabled toggle">
              Disabled
            </Toggle>
          </div>
        ),
      },
      {
        label: "Sizes",
        render: () => (
          <div className="flex flex-wrap items-center gap-2">
            <Toggle variant="outline" size="sm" aria-label="Small">
              Small
            </Toggle>
            <Toggle variant="outline" size="default" aria-label="Default">
              Default
            </Toggle>
            <Toggle variant="outline" size="lg" aria-label="Large">
              Large
            </Toggle>
          </div>
        ),
      },
    ],
  },
  {
    id: "toggle-group",
    combinations: ToggleGroupMatrix,
    title: "Toggle Group",
    category: "foundations",
    variants: [
      {
        label: "Default",
        render: () => (
          <ToggleGroup variant="default" defaultValue={["center"]}>
            <ToggleGroupItem value="left">Left</ToggleGroupItem>
            <ToggleGroupItem value="center">Center</ToggleGroupItem>
            <ToggleGroupItem value="right">Right</ToggleGroupItem>
          </ToggleGroup>
        ),
      },
      {
        label: "Outline",
        render: () => (
          <ToggleGroup variant="outline" defaultValue={["center"]}>
            <ToggleGroupItem value="left">Left</ToggleGroupItem>
            <ToggleGroupItem value="center">Center</ToggleGroupItem>
            <ToggleGroupItem value="right">Right</ToggleGroupItem>
          </ToggleGroup>
        ),
      },
      {
        label: "Joined",
        render: () => (
          <ToggleGroup
            variant="outline"
            spacing={0}
            defaultValue={["week"]}
            aria-label="Time range"
          >
            <ToggleGroupItem value="day">Day</ToggleGroupItem>
            <ToggleGroupItem value="week">Week</ToggleGroupItem>
            <ToggleGroupItem value="month">Month</ToggleGroupItem>
          </ToggleGroup>
        ),
      },
      {
        label: "Sizes",
        render: () => (
          <div className="flex flex-wrap items-center gap-4">
            <ToggleGroup variant="outline" size="sm" defaultValue={["a"]}>
              <ToggleGroupItem value="a">SM</ToggleGroupItem>
              <ToggleGroupItem value="b">B</ToggleGroupItem>
            </ToggleGroup>
            <ToggleGroup variant="outline" size="default" defaultValue={["a"]}>
              <ToggleGroupItem value="a">MD</ToggleGroupItem>
              <ToggleGroupItem value="b">B</ToggleGroupItem>
            </ToggleGroup>
            <ToggleGroup variant="outline" size="lg" defaultValue={["a"]}>
              <ToggleGroupItem value="a">LG</ToggleGroupItem>
              <ToggleGroupItem value="b">B</ToggleGroupItem>
            </ToggleGroup>
          </div>
        ),
      },
    ],
  },
]
