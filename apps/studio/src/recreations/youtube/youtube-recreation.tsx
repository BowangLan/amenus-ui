import { useState, type FormEvent } from "react"
import { Avatar, AvatarFallback } from "@amenus/ui/components/avatar"
import { Badge } from "@amenus/ui/components/badge"
import { Button } from "@amenus/ui/components/button"
import { Card, CardDescription } from "@amenus/ui/components/card"
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@amenus/ui/components/empty"
import { Input } from "@amenus/ui/components/input"
import { Separator } from "@amenus/ui/components/separator"
import { SidebarMenu, SidebarMenuItem } from "@amenus/ui/components/sidebar"
import { ArrowLeft, PanelLeft, RotateCcw, Search, X } from "@amenus/ui/lib/icons"
import { categories, videos, type Video } from "./videos"
import "./youtube.css"

const glyphs = {
  home: "m3 10 9-7 9 7v10h-6v-6H9v6H3z",
  shorts:
    "m9 9 6 3-6 3zM20 7a5 5 0 0 1-2.5 4.4l-1 .6 1 .6a4.5 4.5 0 0 1-4.5 7.8l-8-4.5A4.5 4.5 0 0 1 7 7.6l6.5-3.8A4.4 4.4 0 0 1 20 7Z",
  subs: "M4 10h16v11H4zM6 7h12M9 4h6m-3 13 3-2-3-2z",
  saved: "M6 4h12v16l-6-4-6 4z",
  music: "M9 17V6l11-2v11M9 17a3 2 0 1 1-6 0 3 2 0 0 1 6 0Zm11-2a3 2 0 1 1-6 0 3 2 0 0 1 6 0Z",
  game: "M7 8h10a4 4 0 0 1 4 4l1 4a2 2 0 0 1-3 2l-3-2H8l-3 2a2 2 0 0 1-3-2l1-4a4 4 0 0 1 4-4Zm0 2v5m-2-2.5h4m6-.5h1m2 2h1",
  play: "m8 5 13 7-13 7z",
} as const

type Glyph = keyof typeof glyphs | "clock"

function Icon({ name }: { name: Glyph }) {
  if (name === "clock") return <RotateCcw />
  return (
    <svg
      aria-hidden="true"
      data-ui-icon=""
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={glyphs[name]} />
    </svg>
  )
}

type Feed = "Home" | "Shorts" | "Subscriptions" | "History" | "Watch later"
type View = Feed | "Music" | "Gaming"

const navigation: readonly { label: View; icon: Glyph }[][] = [
  [
    { label: "Home", icon: "home" },
    { label: "Shorts", icon: "shorts" },
    { label: "Subscriptions", icon: "subs" },
  ],
  [
    { label: "History", icon: "clock" },
    { label: "Watch later", icon: "saved" },
  ],
  [
    { label: "Music", icon: "music" },
    { label: "Gaming", icon: "game" },
  ],
]

function YoutubeHeader({
  draft,
  setDraft,
  onSearch,
  onMenu,
  railHidden,
  onHome,
}: {
  draft: string
  setDraft: (value: string) => void
  onSearch: (event: FormEvent<HTMLFormElement>) => void
  onMenu: () => void
  railHidden: boolean
  onHome: () => void
}) {
  return (
    <header className="yt-header">
      <div className="yt-brand-wrap">
        <Button
          type="button"
          size="icon"
          variant="ghost"
          onClick={onMenu}
          aria-label="Toggle YouTube sidebar"
          aria-controls="yt-sidebar"
          aria-expanded={!railHidden}
        >
          <PanelLeft />
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={onHome}
          className="yt-brand"
          aria-label="YouTube home"
        >
          <svg aria-hidden="true" width="30" height="21" viewBox="0 0 30 21">
            <rect width="30" height="21" rx="6" fill="#ff0033" />
            <path d="m12 5 9 5.5-9 5.5z" fill="white" />
          </svg>
          <span>YouTube</span>
        </Button>
      </div>
      <search>
        <form className="yt-search" onSubmit={onSearch}>
          <Input
            type="search"
            aria-label="Search videos"
            placeholder="Search"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
          />
          <Button type="submit" variant="secondary" aria-label="Submit video search">
            <Search />
          </Button>
        </form>
      </search>
      <Avatar className="yt-account" aria-hidden="true">
        <AvatarFallback colorIndex={2}>J</AvatarFallback>
      </Avatar>
    </header>
  )
}

function YoutubeSidebar({
  active,
  hidden,
  onNavigate,
}: {
  active: View
  hidden: boolean
  onNavigate: (view: View) => void
}) {
  return (
    <aside id="yt-sidebar" className="yt-sidebar" hidden={hidden}>
      <nav aria-label="YouTube navigation">
        {navigation.map((group, index) => (
          <div className="yt-nav-group" key={group[0]?.label}>
            {index !== 0 && <Separator />}
            {index !== 0 && <p className="yt-nav-heading">{index === 1 ? "You" : "Explore"}</p>}
            <SidebarMenu>
              {group.map(({ label, icon }) => (
                <SidebarMenuItem key={label}>
                  <Button
                    type="button"
                    variant={active === label ? "secondary" : "ghost"}
                    aria-label={label}
                    aria-current={active === label ? "page" : undefined}
                    onClick={() => onNavigate(label)}
                  >
                    <Icon name={icon} />
                    <span>{label}</span>
                  </Button>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </div>
        ))}
      </nav>
    </aside>
  )
}

function VideoCard({
  video,
  onOpen,
  onSave,
  isSaved,
}: {
  video: Video
  onOpen: () => void
  onSave: () => void
  isSaved: boolean
}) {
  return (
    <Card variant="flush" className="yt-card">
      <Button
        type="button"
        variant="ghost"
        className="yt-thumbnail"
        aria-label={`Preview ${video.title}`}
        onClick={onOpen}
      >
        <img src={video.image} alt="" width="640" height="360" />
        <Badge className="yt-duration">{video.duration}</Badge>
        <span className="yt-play">
          <Icon name="play" />
        </span>
      </Button>
      <div className="yt-metadata">
        <Avatar aria-hidden="true">
          <AvatarFallback colorIndex={video.id}>{video.channel.slice(0, 1)}</AvatarFallback>
        </Avatar>
        <div className="yt-copy">
          <h2 className="yt-video-title">{video.title}</h2>
          <CardDescription>{video.channel}</CardDescription>
          <CardDescription>
            {video.views} views · {video.age}
          </CardDescription>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          className="yt-save"
          aria-label={
            isSaved
              ? `Remove ${video.title} from Watch later`
              : `Save ${video.title} to Watch later`
          }
          aria-pressed={isSaved}
          onClick={onSave}
        >
          <Icon name="saved" />
        </Button>
      </div>
    </Card>
  )
}

export function YoutubeRecreation() {
  const [view, setView] = useState<View>("Home")
  const [category, setCategory] = useState("All")
  const [draft, setDraft] = useState("")
  const [query, setQuery] = useState("")
  const [selected, setSelected] = useState<Video | null>(null)
  const [saved, setSaved] = useState<number[]>([])
  const [history, setHistory] = useState<number[]>([])
  const [railHidden, setRailHidden] = useState(false)
  const filtered = videos.filter((video) => {
    const inView =
      view === "Home" ||
      (view === "Shorts" && video.short) ||
      (view === "Subscriptions" && video.subscribed) ||
      (view === "History" && history.includes(video.id)) ||
      (view === "Watch later" && saved.includes(video.id)) ||
      view === video.category
    const matchesQuery = `${video.title} ${video.channel} ${video.category}`
      .toLowerCase()
      .includes(query.toLowerCase())
    return inView && (category === "All" || category === video.category) && matchesQuery
  })

  function navigate(next: View) {
    setView(next)
    setCategory("All")
    setDraft("")
    setQuery("")
    setSelected(null)
  }

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setView("Home")
    setCategory("All")
    setQuery(draft.trim())
    setSelected(null)
  }

  function preview(video: Video) {
    setSelected(video)
    setHistory((ids) => (ids.includes(video.id) ? ids : [...ids, video.id]))
  }

  function toggleSaved(id: number) {
    setSaved((ids) => (ids.includes(id) ? ids.filter((entry) => entry !== id) : [...ids, id]))
  }

  return (
    <div className="yt-app" data-rail-hidden={railHidden}>
      <YoutubeHeader
        draft={draft}
        setDraft={setDraft}
        onSearch={search}
        onMenu={() => setRailHidden((hidden) => !hidden)}
        railHidden={railHidden}
        onHome={() => navigate("Home")}
      />
      <YoutubeSidebar active={view} hidden={railHidden} onNavigate={navigate} />
      <main aria-label="YouTube recreation" className="yt-main">
        {selected ? (
          <div className="yt-watch" key={selected.id}>
            <Button type="button" variant="ghost" onClick={() => setSelected(null)}>
              <ArrowLeft /> Back to videos
            </Button>
            <img src={selected.image} alt="" width="640" height="360" />
            <h1>{selected.title}</h1>
            <p>
              {selected.channel} · {selected.views} views
            </p>
            <p className="yt-note">
              Studio preview · This sample shows artwork, not video playback.
            </p>
          </div>
        ) : (
          <>
            {view === "Home" && !query && (
              <fieldset className="yt-topics" aria-label="Video topics">
                {categories.map((topic) => (
                  <Button
                    type="button"
                    key={topic}
                    variant={category === topic ? "default" : "secondary"}
                    aria-pressed={category === topic}
                    onClick={() => setCategory(topic)}
                  >
                    {topic}
                  </Button>
                ))}
              </fieldset>
            )}
            {(query || view !== "Home") && (
              <div className="yt-view-heading">
                <h1>{query ? `Results for “${query}”` : view}</h1>
                {query && (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => navigate("Home")}
                    aria-label="Clear search"
                  >
                    <X />
                  </Button>
                )}
              </div>
            )}
            {filtered.length ? (
              <section className="yt-video-grid" aria-label="Videos">
                {filtered.map((video) => (
                  <VideoCard
                    key={video.id}
                    video={video}
                    onOpen={() => preview(video)}
                    onSave={() => toggleSaved(video.id)}
                    isSaved={saved.includes(video.id)}
                  />
                ))}
              </section>
            ) : (
              <Empty>
                <EmptyHeader>
                  <EmptyTitle>No videos here yet</EmptyTitle>
                  <EmptyDescription>
                    {view === "Watch later"
                      ? "Save a video from Home to see it here."
                      : view === "History"
                        ? "Preview a video to add it to your history."
                        : "Try another topic or search term."}
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            )}
          </>
        )}
      </main>
    </div>
  )
}
