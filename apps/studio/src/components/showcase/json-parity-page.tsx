import { useLayoutEffect, useMemo, useState, type RefCallback } from "react"
import { Button } from "@amenus/ui/components/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@amenus/ui/components/card"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@amenus/ui/components/dropdown-menu"
import { Input } from "@amenus/ui/components/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@amenus/ui/components/select"
import {
  Archive,
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Copy,
  Link,
  Mail,
  Plus,
  Share,
} from "@amenus/ui/lib/icons"
import {
  assertValidProfile,
  DesignSystem,
  translateProfile,
  withTokens,
  type Profile,
} from "@amenus/ui/system"
import linear from "@amenus/ui/system/profiles/linear.json"
import neutral from "@amenus/ui/system/profiles/neutral.json"

assertValidProfile(neutral)
assertValidProfile(linear)
const profiles: Record<"neutral" | "linear", Profile> = { neutral, linear }
const sizes = ["xs", "sm", "default", "lg"] as const
const variants = ["solid", "soft", "outline", "ghost", "link"] as const
const intents = ["neutral", "accent", "success", "warning", "danger"] as const

function Buttons() {
  return (
    <section className="space-y-3">
      <h3 className="font-semibold">Button</h3>
      {variants.map((variant) => (
        <div key={variant} className="flex flex-wrap items-center gap-2">
          <Button variant={variant}>{variant}</Button>
          {intents.map((intent) => (
            <Button key={intent} variant={variant} intent={intent}>
              {intent}
            </Button>
          ))}
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-3">
        {sizes.map((size) => (
          <div key={size} className="flex items-center gap-1">
            <Button variant="outline" size={size}>
              <Plus data-icon="inline-start" />
              {size}
              <ArrowRight data-icon="inline-end" />
            </Button>
            <Button variant="soft" size={size} iconOnly aria-label={`Add (${size})`}>
              <Plus />
            </Button>
          </div>
        ))}
      </div>
      <Button radiusRole="picker" variant="outline">
        Picker corners
        <ChevronDown data-icon="inline-end" />
      </Button>
    </section>
  )
}

type PopupProps = { popupRef?: RefCallback<HTMLDivElement> }

function Fields({ popupRef }: PopupProps) {
  return (
    <section className="space-y-3">
      <h3 className="font-semibold">Input &amp; Select</h3>
      {([...sizes, "disabled", "invalid"] as const).map((state) => {
        const disabled = state === "disabled"
        const invalid = state === "invalid"
        const size = state === "disabled" || state === "invalid" ? "default" : state
        return (
          <div key={state} className="grid grid-cols-[4rem_1fr_1fr] items-center gap-2">
            <span className="font-mono text-xs text-muted-foreground">{state}</span>
            <Input
              aria-label={`Name (${state})`}
              placeholder="Name"
              size={size}
              disabled={disabled}
              aria-invalid={invalid}
            />
            <Select disabled={disabled}>
              <SelectTrigger
                aria-label={`Team (${state})`}
                size={size}
                aria-invalid={invalid}
                className="w-full min-w-0"
              >
                <SelectValue placeholder="Team" />
              </SelectTrigger>
              <SelectContent ref={popupRef}>
                {["Design", "Product", "Support"].map((team) => (
                  <SelectItem value={team} key={team}>
                    {team}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )
      })}
    </section>
  )
}

function Cards() {
  return (
    <section className="space-y-3">
      <h3 className="font-semibold">Card</h3>
      <Card>
        <CardHeader>
          <CardTitle>Project access</CardTitle>
          <CardDescription>Design team</CardDescription>
          <CardAction>
            <Button size="sm" variant="outline">
              <Plus data-icon="inline-start" />
              Invite
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent>All members can view this project.</CardContent>
        <CardFooter>
          <Button intent="accent">Save changes</Button>
          <Button variant="ghost">Cancel</Button>
        </CardFooter>
      </Card>
      <div className="grid grid-cols-2 gap-3">
        <Card size="sm">
          <CardHeader>
            <CardTitle>Compact</CardTitle>
            <CardDescription>3 editors</CardDescription>
          </CardHeader>
        </Card>
        <Card variant="flush">
          <CardHeader>
            <CardTitle>Flush</CardTitle>
          </CardHeader>
          <CardFooter>8 viewers</CardFooter>
        </Card>
      </div>
    </section>
  )
}

function Actions({ popupRef }: PopupProps) {
  return (
    <section className="space-y-3">
      <h3 className="font-semibold">DropdownMenu</h3>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="outline" />}>
          Project actions
          <ChevronDown data-icon="inline-end" />
        </DropdownMenuTrigger>
        <DropdownMenuContent ref={popupRef}>
          <DropdownMenuGroup>
            <DropdownMenuLabel>Project</DropdownMenuLabel>
            <DropdownMenuItem>
              <Copy />
              Duplicate<DropdownMenuShortcut>⌘D</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <Share />
                Share
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent ref={popupRef}>
                <DropdownMenuItem>
                  <Mail />
                  Email
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Link />
                  Copy link
                </DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuItem disabled>Move to team</DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuCheckboxItem defaultChecked>Notify me</DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem>Public link</DropdownMenuCheckboxItem>
          <DropdownMenuSeparator />
          <DropdownMenuRadioGroup defaultValue="view" aria-label="Permissions">
            <DropdownMenuRadioItem value="view">Can view</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="edit">Can edit</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive">
            <Archive />
            Archive<DropdownMenuShortcut>⌘⇧A</DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </section>
  )
}

function Examples({ title, popupRef }: PopupProps & { title: string }) {
  return (
    <section aria-label={title} className="space-y-6">
      <h2 className="border-b pb-3 text-lg font-semibold">{title}</h2>
      <Buttons />
      <Fields popupRef={popupRef} />
      <Cards />
      <Actions popupRef={popupRef} />
    </section>
  )
}

type PageProps = { dark: boolean; onToggleTheme: () => void; navigate: (path: string) => void }

export default function JsonParityPage({ dark, onToggleTheme, navigate }: PageProps) {
  const [id, setId] = useState<keyof typeof profiles>("neutral")
  const [branded, setBranded] = useState(false)
  const scope = `json-${id}${branded ? "-teal" : ""}`
  const activeProfile = useMemo(
    () =>
      branded
        ? withTokens(profiles[id], {
            color: {
              primary: { light: "#0f766e", dark: "#5eead4" },
              primaryForeground: { light: "#fff", dark: "#042f2e" },
              primaryHover: { light: "#115e59", dark: "#99f6e4" },
              primaryActive: { light: "#134e4a", dark: "#2dd4bf" },
              ring: "{color.primary}",
            },
            radius: { action: "9999px" },
          })
        : profiles[id],
    [id, branded],
  )
  const css = useMemo(() => translateProfile(activeProfile, { scope }), [activeProfile, scope])

  // A saved catalog profile on <html> would also match controls in both columns.
  useLayoutEffect(() => {
    const root = document.documentElement
    const previous = root.dataset.designSystem
    root.dataset.designSystem = "neutral"
    return () => {
      if (previous === undefined) delete root.dataset.designSystem
      else root.dataset.designSystem = previous
    }
  }, [])

  // Legacy popups go to the body. Give their positioner the same scope as the left column.
  const legacyPopup: RefCallback<HTMLDivElement> = (popup) => {
    const positioner = popup?.parentElement
    if (!positioner) return
    positioner.dataset.designSystem = id
    positioner.classList.toggle("dark", dark)
    positioner.classList.add("font-sans", "font-normal", "text-sm")
  }
  const column = `min-w-0 rounded-xl border bg-background p-4 font-sans text-sm font-normal text-foreground sm:p-6 ${dark ? "dark" : "light"}`

  return (
    <main className="mx-auto max-w-screen-2xl space-y-5 p-3 sm:p-6">
      <header className="flex flex-wrap items-center gap-4">
        <a
          href="/"
          className="inline-flex items-center gap-1 hover:underline"
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
            event.preventDefault()
            navigate("/")
          }}
        >
          <ArrowLeft size={16} />
          Catalog
        </a>
        <h1 className="me-auto text-xl font-semibold">JSON profile parity</h1>
        <label className="flex items-center gap-2">
          Profile
          <select
            value={id}
            className="rounded-md border bg-background px-2 py-1"
            onChange={(event) => setId(event.target.value === "linear" ? "linear" : "neutral")}
          >
            <option value="neutral">Neutral</option>
            <option value="linear">Linear</option>
          </select>
        </label>
        <Button variant="outline" onClick={onToggleTheme}>
          Switch to {dark ? "light" : "dark"}
        </Button>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={branded}
            onChange={(event) => setBranded(event.target.checked)}
          />
          JSON Brand Override · Teal Pill
        </label>
      </header>
      <div className="grid gap-4 lg:grid-cols-2">
        <div data-design-system={id} className={column}>
          <Examples title="Legacy CSS" popupRef={legacyPopup} />
        </div>
        <DesignSystem profile={activeProfile} scopeId={scope} className={column}>
          <Examples title="Runtime JSON" />
        </DesignSystem>
      </div>
      <details className="rounded-xl border p-4">
        <summary className="cursor-pointer font-medium">Inspector</summary>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {[
            ["Profile JSON", JSON.stringify(activeProfile, null, 2)],
            ["Generated CSS", css],
          ].map(([label, code]) => (
            <section key={label} className="min-w-0 space-y-2">
              <h2 className="font-semibold">{label}</h2>
              <pre className="max-h-96 overflow-auto rounded-lg bg-muted p-3 text-xs">
                <code>{code}</code>
              </pre>
            </section>
          ))}
        </div>
      </details>
    </main>
  )
}
