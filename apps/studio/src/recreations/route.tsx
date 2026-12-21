import { useEffect } from "react"
import { Link, useNavigate, useParams, useSearchParams } from "react-router"
import { Badge } from "@amenus/ui/components/badge"
import { buttonVariants } from "@amenus/ui/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@amenus/ui/components/card"
import {
  Menubar,
  MenubarContent,
  MenubarGroup,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarTrigger,
} from "@amenus/ui/components/menubar"
import { ArrowLeft, ArrowUpRight, ChevronDown, Layers, Palette } from "@amenus/ui/lib/icons"
import { DesignSystem } from "@amenus/ui/system"

import { ensureProfileAssets, systems } from "../components/showcase/design-systems"
import { preloadable } from "../lib/preloadable"
import { recreationPath, recreations, type Recreation, type RecreationId } from "./catalog"
import { recreationProfiles } from "./profiles"
import "./recreations.css"

const fallback = <output className="block p-(--ui-space-section)">Loading recreation…</output>

export const recreationViews = {
  youtube: preloadable(
    async () => ({ default: (await import("./youtube/youtube-recreation")).YoutubeRecreation }),
    fallback,
  ),
  linear: preloadable(
    async () => ({ default: (await import("./linear/linear-recreation")).LinearRecreation }),
    fallback,
  ),
  classic: preloadable(
    async () => ({ default: (await import("./transfers/workspaces")).ClassicRecreation }),
    fallback,
  ),
  tablo: preloadable(
    async () => ({ default: (await import("./transfers/workspaces")).TabloRecreation }),
    fallback,
  ),
} satisfies Record<RecreationId, unknown>

function StudioLink({ floating = false }: { floating?: boolean }) {
  return (
    <Link
      to="/"
      aria-label="Back to Studio"
      title="Back to Studio"
      className={buttonVariants({
        variant: floating ? "outline" : "ghost",
        iconOnly: floating,
        className: floating ? "recreation-back" : "self-start",
      })}
    >
      <ArrowLeft aria-hidden />
      {!floating && "Studio"}
    </Link>
  )
}

export function RecreationsIndex() {
  return (
    <main className="mx-auto flex min-h-svh max-w-4xl flex-col justify-center gap-(--ui-space-display) p-(--ui-space-display)">
      <StudioLink />
      <header className="space-y-(--ui-space-inline)">
        <Badge variant="outline">Amenus Studio</Badge>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Recreations</h1>
        <p className="max-w-lg text-muted-foreground">
          Full-screen studies built from Amenus components. Open a page and swap profiles to see how
          the same interface changes.
        </p>
      </header>
      <div className="grid gap-(--ui-space-section) sm:grid-cols-2">
        {recreations.map((recreation) => (
          <Card key={recreation.id}>
            <CardHeader>
              <CardTitle>{recreation.name}</CardTitle>
              <CardDescription>{recreation.title}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col items-start gap-(--ui-space-section)">
              <p className="flex-1 text-sm text-muted-foreground">{recreation.description}</p>
              <Link
                to={recreationPath(recreation.id)}
                onFocus={() => void recreationViews[recreation.id].preload()}
                onPointerEnter={() => void recreationViews[recreation.id].preload()}
                className={buttonVariants({ variant: "outline" })}
                aria-label={`Open ${recreation.name} recreation`}
              >
                Open recreation <ArrowUpRight data-icon="inline-end" aria-hidden />
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        Independent UI studies with demo data. Not affiliated with YouTube, Linear or BoltTorrent.
      </p>
    </main>
  )
}

function RecreationToolbar({
  recreation,
  profileId,
  onPageChange,
  onProfileChange,
}: {
  recreation: Recreation
  profileId: string
  onPageChange: (id: string) => void
  onProfileChange: (id: string) => void
}) {
  return (
    <div className="recreation-toolbar">
      <StudioLink floating />
      <div className="recreation-dock">
        <Menubar aria-label="Recreation pages" className="recreation-menubar">
          <MenubarMenu modal={false}>
            <MenubarTrigger size="sm" aria-label={`Switch recreation: ${recreation.name}`}>
              <Layers aria-hidden />
              <span className="recreation-trigger-label">
                <span className="recreation-trigger-current">{recreation.name}</span>
                <span className="recreation-trigger-purpose">Page</span>
              </span>
              <ChevronDown aria-hidden className="recreation-trigger-chevron" />
            </MenubarTrigger>
            <MenubarContent side="top" align="center" alignOffset={0}>
              <MenubarGroup>
                <MenubarRadioGroup value={recreation.id} onValueChange={onPageChange}>
                  {recreations.map(({ id, name }) => (
                    <MenubarRadioItem key={id} value={id} closeOnClick>
                      {name}
                    </MenubarRadioItem>
                  ))}
                </MenubarRadioGroup>
              </MenubarGroup>
            </MenubarContent>
          </MenubarMenu>
        </Menubar>
        <Menubar aria-label="Recreation profiles" className="recreation-menubar">
          <MenubarMenu modal={false}>
            <MenubarTrigger
              size="sm"
              aria-label={`Design profile: ${systems[profileId] ?? profileId}`}
            >
              <Palette aria-hidden />
              <span className="recreation-trigger-label">
                <span className="recreation-trigger-current">
                  {systems[profileId] ?? profileId}
                </span>
                <span className="recreation-trigger-purpose">Profile</span>
              </span>
              <ChevronDown aria-hidden className="recreation-trigger-chevron" />
            </MenubarTrigger>
            <MenubarContent side="top" align="center" alignOffset={0}>
              <MenubarGroup>
                <MenubarRadioGroup value={profileId} onValueChange={onProfileChange}>
                  {[...recreationProfiles.keys()].map((id) => (
                    <MenubarRadioItem key={id} value={id} closeOnClick>
                      {systems[id] ?? id}
                    </MenubarRadioItem>
                  ))}
                </MenubarRadioGroup>
              </MenubarGroup>
            </MenubarContent>
          </MenubarMenu>
        </Menubar>
      </div>
    </div>
  )
}

export function RecreationRoute() {
  const { id } = useParams()
  const recreation = recreations.find((entry) => entry.id === id)
  return recreation ? <RecreationStage recreation={recreation} /> : <RecreationsIndex />
}

function RecreationStage({ recreation }: { recreation: Recreation }) {
  const navigate = useNavigate()
  const [search, setSearch] = useSearchParams()
  const profileId = search.get("profile")
  const profile =
    (profileId ? recreationProfiles.get(profileId) : undefined) ??
    recreationProfiles.get(recreation.profile)!
  const schemeParam = search.get("scheme")
  const scheme = schemeParam === "light" || schemeParam === "dark" ? schemeParam : recreation.scheme
  const View = recreationViews[recreation.id].Component

  useEffect(() => ensureProfileAssets(profile.id), [profile.id])

  function switchPage(nextId: string) {
    const next = recreations.find((entry) => entry.id === nextId)
    if (next && next.id !== recreation.id) {
      const nextSearch = new URLSearchParams(search)
      if (recreation.id === "youtube") nextSearch.delete("v")
      void navigate({ pathname: recreationPath(next.id), search: nextSearch.toString() })
    }
  }

  function switchProfile(id: string) {
    const next = new URLSearchParams(search)
    next.set("profile", id)
    setSearch(next, { preventScrollReset: true })
  }

  return (
    <DesignSystem
      profile={profile}
      scopeId="studio-recreation"
      className={`recreation-stage ${scheme} bg-background font-sans text-foreground`}
    >
      <View />
      <RecreationToolbar
        recreation={recreation}
        profileId={profile.id}
        onPageChange={switchPage}
        onProfileChange={switchProfile}
      />
    </DesignSystem>
  )
}
