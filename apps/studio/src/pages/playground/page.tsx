import { useMemo, useState } from "react"
import { Link } from "react-router"
import { ArrowLeft, Copy, Moon, RotateCcw, Sun, PanelLeft } from "@amenus/ui/lib/icons"
import { Button, buttonVariants } from "@amenus/ui/components/button"
import { NativeSelect, NativeSelectOption } from "@amenus/ui/components/native-select"
import data from "virtual:system-map"
import { ALL_ITEMS } from "../../components/showcase"
import { SystemPicker } from "../../components/showcase/system-picker"
import { profileTokens } from "../../lib/impact"
import { playgroundDrafts, saveDraft, selectorFor, type Overrides } from "./drafts"
import { LivePreview } from "./live-preview"
import { TokenEditor, tokenList } from "./token-editor"
import "./playground.css"

export default function PlaygroundPage({
  dark,
  onToggleTheme,
}: {
  dark: boolean
  onToggleTheme: () => void
}) {
  const [profile, setProfile] = useState(
    () => document.documentElement.dataset.designSystem ?? "neutral",
  )
  const [preview, setPreview] = useState("")
  const [collapsed, setCollapsed] = useState(false)
  const [copy, setCopy] = useState("Copy CSS")
  const [drafts, setDrafts] = useState(playgroundDrafts)
  const selector = selectorFor(profile, dark)
  const draft = drafts.get(selector) ?? {}
  const tokens = useMemo(
    () => tokenList(profileTokens(data, profile, dark, window.devicePixelRatio)),
    [profile, dark],
  )
  const changed = Object.keys(draft).length > 0
  function update(next: Overrides) {
    setDrafts(saveDraft(selector, next))
    setCopy("Copy CSS")
  }
  async function copyCSS() {
    const lines = Object.entries(draft).map(([name, value]) => `  ${name}: ${value};`)
    try {
      await navigator.clipboard.writeText([selector + " {", ...lines, "}"].join("\n"))
      setCopy("Copied")
    } catch {
      setCopy("Copy failed")
    }
  }
  return (
    <div className="flex h-dvh flex-col">
      <header
        data-design-system="neutral"
        className="flex flex-wrap items-center gap-2 border-b bg-background px-3 py-2 font-sans text-sm text-foreground"
      >
        <Link
          to="/"
          aria-label="Back to catalog"
          className={buttonVariants({ variant: "ghost", iconOnly: true })}
        >
          <ArrowLeft />
        </Link>
        <h1 className="mr-auto font-semibold sm:mr-3">Playground</h1>
        <Button
          variant="ghost"
          iconOnly
          aria-label="Toggle token editor"
          aria-pressed={!collapsed}
          onClick={() => setCollapsed(!collapsed)}
        >
          <PanelLeft />
        </Button>
        <div className="flex items-center gap-2 max-sm:order-last max-sm:w-full">
          <SystemPicker
            initialSystem={profile}
            onChange={(next) => {
              setProfile(next)
              setCopy("Copy CSS")
            }}
          />
          <Button
            variant="outline"
            iconOnly
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            onClick={() => {
              onToggleTheme()
              setCopy("Copy CSS")
            }}
          >
            {dark ? <Sun /> : <Moon />}
          </Button>
          <NativeSelect
            aria-label="Preview"
            value={preview}
            onChange={(e) => setPreview(e.target.value)}
            className="min-w-0 max-sm:flex-1"
          >
            <NativeSelectOption value="">All blocks</NativeSelectOption>
            <optgroup label="Components">
              {ALL_ITEMS.map((item) => (
                <NativeSelectOption key={item.id} value={item.id}>
                  {item.title}
                </NativeSelectOption>
              ))}
            </optgroup>
          </NativeSelect>
        </div>
        <Button
          variant="ghost"
          className="sm:ml-auto"
          disabled={!changed}
          aria-label="Reset edits"
          title="Reset this profile and color mode"
          onClick={() => update({})}
        >
          <RotateCcw />
          <span className="hidden md:inline">Reset</span>
        </Button>
        {changed && (
          <span className="hidden text-xs text-muted-foreground lg:inline">
            Applied across Studio in this tab
          </span>
        )}
        <Button disabled={!changed} onClick={copyCSS}>
          <Copy />
          {copy}
        </Button>
      </header>
      <div className="pg-workspace" data-collapsed={collapsed}>
        {!collapsed && (
          <TokenEditor key={selector} tokens={tokens} draft={draft} onChange={update} />
        )}
        <LivePreview key={preview} id={preview} />
      </div>
    </div>
  )
}
