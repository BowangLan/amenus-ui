import { useEffect, useRef, useState, type FormEvent } from "react"
import { useSearchParams } from "react-router"
import { Avatar, AvatarFallback } from "@amenus/ui/components/avatar"
import { Badge } from "@amenus/ui/components/badge"
import { Button } from "@amenus/ui/components/button"
import { Card, CardDescription } from "@amenus/ui/components/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuGroup,
  DropdownMenuTrigger,
} from "@amenus/ui/components/dropdown-menu"
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@amenus/ui/components/empty"
import { Input } from "@amenus/ui/components/input"
import { Separator } from "@amenus/ui/components/separator"
import { SidebarMenu, SidebarMenuItem } from "@amenus/ui/components/sidebar"
import {
  ArrowDown,
  ChevronRight,
  Folder,
  Heart,
  MoreHorizontal,
  Plus,
  RotateCcw,
  Search,
  UserRound,
  X,
} from "@amenus/ui/lib/icons"
import { categories, videos, type Video } from "./videos"
import { YoutubeWatch } from "./youtube-watch"
import "./youtube.css"

const glyphs = {
  menu: "M4 6h16M4 12h16M4 18h16",
  bell: "M18 8a6 6 0 0 0-12 0c0 7-3 8-3 9h18c0-1-3-2-3-9m-8 12a2 2 0 0 0 4 0",
  mic: "M12 15a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v7a3 3 0 0 0 3 3zm7-4v1a7 7 0 0 1-14 0v-1m7 8v3m-3 0h6",
  home: "m3 10 9-7 9 7v10h-6v-6H9v6H3z",
  shorts:
    "m9 9 6 3-6 3zM20 7a5 5 0 0 1-2.5 4.4l-1 .6 1 .6a4.5 4.5 0 0 1-4.5 7.8l-8-4.5A4.5 4.5 0 0 1 7 7.6l6.5-3.8A4.4 4.4 0 0 1 20 7Z",
  subs: "M4 10h16v11H4zM6 7h12M9 4h6m-3 13 3-2-3-2z",
  saved: "M6 4h12v16l-6-4-6 4z",
  music: "M9 17V6l11-2v11M9 17a3 2 0 1 1-6 0 3 2 0 0 1 6 0Zm11-2a3 2 0 1 1-6 0 3 2 0 0 1 6 0Z",
  game: "M7 8h10a4 4 0 0 1 4 4l1 4a2 2 0 0 1-3 2l-3-2H8l-3 2a2 2 0 0 1-3-2l1-4a4 4 0 0 1 4-4Zm0 2v5m-2-2.5h4m6-.5h1m2 2h1",
  play: "m8 5 13 7-13 7z",
} as const

type Glyph = keyof typeof glyphs | "clock" | "folder" | "heart" | "user" | "download"

function Icon({ name }: { name: Glyph }) {
  if (name === "clock") return <RotateCcw />
  if (name === "folder") return <Folder />
  if (name === "heart") return <Heart />
  if (name === "user") return <UserRound />
  if (name === "download") return <ArrowDown />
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

const subscribedChannels = [
  ...new Set(videos.filter((video) => video.subscribed).map((video) => video.channel)),
]

type View =
  | "Home"
  | "Shorts"
  | "Subscriptions"
  | "History"
  | "Watch later"
  | "Your channel"
  | "Playlists"
  | "Your videos"
  | "Liked videos"
  | "Downloads"
  | "Music"
  | "Gaming"
  | "Film"
  | "Science"
  | "Travel"
  | "Coding"
  | `channel:${string}`

type SidebarEntry = { label: View; icon: Glyph }
const primaryNavigation: readonly SidebarEntry[] = [
  { label: "Home", icon: "home" },
  { label: "Shorts", icon: "shorts" },
  { label: "Subscriptions", icon: "subs" },
]
const personalNavigation: readonly SidebarEntry[] = [
  { label: "Your channel", icon: "user" },
  { label: "History", icon: "clock" },
  { label: "Playlists", icon: "folder" },
  { label: "Your videos", icon: "play" },
  { label: "Watch later", icon: "saved" },
  { label: "Liked videos", icon: "heart" },
  { label: "Downloads", icon: "download" },
]
const exploreNavigation: readonly SidebarEntry[] = [
  { label: "Music", icon: "music" },
  { label: "Film", icon: "play" },
  { label: "Gaming", icon: "game" },
  { label: "Science", icon: "folder" },
  { label: "Travel", icon: "folder" },
  { label: "Coding", icon: "folder" },
]

function viewTitle(view: View) {
  return view.startsWith("channel:") ? view.slice("channel:".length) : view
}

function YoutubeHeader({
  draft,
  setDraft,
  onSearch,
  onMenu,
  railHidden,
  onHome,
  onPersonal,
  compactWatch,
  onCompactSearch,
}: {
  draft: string
  setDraft: (value: string) => void
  onSearch: (event: FormEvent<HTMLFormElement>) => void
  onMenu: () => void
  railHidden: boolean
  onHome: () => void
  onPersonal: () => void
  compactWatch: boolean
  onCompactSearch: () => void
}) {
  const [searchOpen, setSearchOpen] = useState(false)
  const field = useRef<HTMLInputElement>(null)
  const openButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (searchOpen) field.current?.focus()
  }, [searchOpen])

  function closeSearch() {
    setSearchOpen(false)
    openButton.current?.focus()
  }

  return (
    <header className="yt-header" data-search-open={searchOpen}>
      <div className="yt-brand-wrap">
        <Button
          type="button"
          size="icon"
          variant="ghost"
          onClick={() => {
            setSearchOpen(false)
            onMenu()
          }}
          aria-label="Toggle YouTube sidebar"
          aria-controls="yt-sidebar"
          aria-expanded={!railHidden}
        >
          <Icon name="menu" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={() => {
            setSearchOpen(false)
            onHome()
          }}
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
      <search className="yt-search-area" id="yt-header-search">
        <form
          className="yt-search"
          onSubmit={(event) => {
            onSearch(event)
            setSearchOpen(false)
          }}
        >
          <Input
            ref={field}
            type="search"
            onKeyDown={(event) => {
              if (event.key === "Escape" && searchOpen) closeSearch()
            }}
            size="lg"
            aria-label="Search videos"
            placeholder="Search"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
          />
          <Button type="submit" size="lg" variant="outline" aria-label="Submit video search">
            <Search />
          </Button>
        </form>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="secondary"
                size="icon"
                className="yt-mic"
                aria-label="Search with your voice"
              />
            }
          >
            <Icon name="mic" />
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuGroup>
              <DropdownMenuLabel>Voice search</DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuItem disabled>Not available in this preview</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        {compactWatch && searchOpen && (
          <Button
            variant="ghost"
            size="icon"
            className="yt-search-close"
            aria-label="Close search"
            onClick={closeSearch}
          >
            <X />
          </Button>
        )}
      </search>
      <div className="yt-header-actions">
        {compactWatch && (
          <Button
            ref={openButton}
            variant="ghost"
            size="icon"
            className="yt-compact-search"
            aria-label="Open search"
            aria-expanded={searchOpen}
            aria-controls="yt-header-search"
            onClick={() => {
              if (searchOpen) closeSearch()
              else {
                onCompactSearch()
                setSearchOpen(true)
              }
            }}
          >
            <Search />
          </Button>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<Button variant="secondary" className="yt-create" aria-label="Create" />}
          >
            <Plus />
            <span>Create</span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem disabled>Upload video</DropdownMenuItem>
            <DropdownMenuItem disabled>Go live</DropdownMenuItem>
            <DropdownMenuItem disabled>Create post</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                className="yt-notifications"
                aria-label="Notifications"
              />
            }
          >
            <Icon name="bell" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuGroup>
              <DropdownMenuLabel>Notifications</DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuItem disabled>You're all caught up</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                className="yt-account"
                aria-label="YouTube account"
              />
            }
          >
            <Avatar aria-hidden="true">
              <AvatarFallback colorIndex={2}>J</AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={onPersonal}>
              <UserRound /> Your channel
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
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
  function renderNavigation(entries: readonly SidebarEntry[]) {
    return (
      <SidebarMenu>
        {entries.map(({ label, icon }) => (
          <SidebarMenuItem key={label}>
            <Button
              type="button"
              variant={active === label ? "secondary" : "ghost"}
              aria-label={label}
              radiusRole="picker"
              aria-current={active === label ? "page" : undefined}
              onClick={() => onNavigate(label)}
            >
              <Icon name={icon} />
              <span>{label === "Film" ? "Movies & TV" : label}</span>
            </Button>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    )
  }

  return (
    <aside id="yt-sidebar" className="yt-sidebar" hidden={hidden}>
      <nav aria-label="YouTube navigation">
        <div className="yt-nav-group">{renderNavigation(primaryNavigation)}</div>
        <div className="yt-nav-group">
          <Separator />
          <p className="yt-nav-heading">
            You <ChevronRight />
          </p>
          {renderNavigation(personalNavigation)}
        </div>
        <div className="yt-nav-group yt-channel-group">
          <Separator />
          <p className="yt-nav-heading">Subscriptions</p>
          <SidebarMenu>
            {subscribedChannels.map((channel, index) => {
              const destination: View = `channel:${channel}`
              return (
                <SidebarMenuItem key={channel}>
                  <Button
                    type="button"
                    variant={active === destination ? "secondary" : "ghost"}
                    aria-label={channel}
                    radiusRole="picker"
                    aria-current={active === destination ? "page" : undefined}
                    onClick={() => onNavigate(destination)}
                  >
                    <Avatar size="sm" aria-hidden="true">
                      <AvatarFallback colorIndex={index}>{channel.slice(0, 1)}</AvatarFallback>
                    </Avatar>
                    <span>{channel}</span>
                  </Button>
                </SidebarMenuItem>
              )
            })}
          </SidebarMenu>
        </div>
        <div className="yt-nav-group">
          <Separator />
          <p className="yt-nav-heading">Explore</p>
          {renderNavigation(exploreNavigation)}
        </div>
      </nav>
    </aside>
  )
}

function YoutubeTopics({
  category,
  onSelect,
}: {
  category: string
  onSelect: (value: string) => void
}) {
  const topics = useRef<HTMLFieldSetElement>(null)
  return (
    <div className="yt-topic-strip">
      <fieldset className="yt-topics" ref={topics} aria-label="Video topics">
        {categories.map((topic) => (
          <Button
            type="button"
            key={topic}
            radiusRole="picker"
            variant={category === topic ? "default" : "secondary"}
            aria-pressed={category === topic}
            onClick={() => onSelect(topic)}
          >
            {topic}
          </Button>
        ))}
      </fieldset>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className="yt-topic-next"
        aria-label="Scroll video topics"
        onClick={() => {
          const strip = topics.current
          if (!strip) return
          const atEnd = strip.scrollLeft >= strip.scrollWidth - strip.clientWidth - 1
          strip.scrollTo({ left: atEnd ? 0 : strip.scrollLeft + strip.clientWidth / 2 })
        }}
      >
        <ChevronRight />
      </Button>
    </div>
  )
}

function VideoCard({
  video,
  onOpen,
  onSave,
  isSaved,
  onLike,
  isLiked,
}: {
  video: Video
  onOpen: () => void
  onSave: () => void
  isSaved: boolean
  onLike: () => void
  isLiked: boolean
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
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="yt-video-menu"
                aria-label={`More actions for ${video.title}`}
              />
            }
          >
            <MoreHorizontal />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={onSave}>
              <Icon name="saved" />
              {isSaved ? "Remove from Watch later" : "Save to Watch later"}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onLike}>
              <Heart />
              {isLiked ? "Remove like" : "Like this video"}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </Card>
  )
}

export function YoutubeRecreation() {
  const [view, setView] = useState<View>("Home")
  const [category, setCategory] = useState("All")
  const [draft, setDraft] = useState("")
  const [query, setQuery] = useState("")
  const [params, setParams] = useSearchParams()
  const selected = videos.find((video) => String(video.id) === params.get("v"))
  const selectedId = selected?.id
  const [watchMenu, setWatchMenu] = useState(false)
  const [theater, setTheater] = useState(false)
  const [comments, setComments] = useState<Partial<Record<number, readonly string[]>>>({})
  const [subscribed, setSubscribed] = useState(subscribedChannels)
  const main = useRef<HTMLElement>(null)
  const [saved, setSaved] = useState<number[]>([])
  const [reactions, setReactions] = useState<Partial<Record<number, "like" | "dislike">>>({})
  const [history, setHistory] = useState<number[]>(() =>
    selectedId === undefined ? [] : [selectedId],
  )
  const [railHidden, setRailHidden] = useState(false)
  const effectiveRailHidden = selected ? !watchMenu : railHidden

  useEffect(() => {
    main.current?.scrollTo(0, 0)
  }, [selectedId])

  function setVideo(id?: number) {
    if (id === undefined && !params.has("v")) return
    const next = new URLSearchParams(params)
    if (id === undefined) next.delete("v")
    else next.set("v", String(id))
    setParams(next, { preventScrollReset: true })
    setWatchMenu(false)
  }

  function toggleReaction(id: number, choice: "like" | "dislike") {
    setReactions((current) => ({ ...current, [id]: current[id] === choice ? undefined : choice }))
  }

  const filtered = videos.filter((video) => {
    const inView =
      view === "Home" ||
      (view === "Shorts" && video.short) ||
      (view === "Subscriptions" && subscribed.includes(video.channel)) ||
      (view === "History" && history.includes(video.id)) ||
      ((view === "Watch later" || view === "Playlists") && saved.includes(video.id)) ||
      (view === "Liked videos" && reactions[video.id] === "like") ||
      (view.startsWith("channel:") && viewTitle(view) === video.channel) ||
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
    setVideo()
  }

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setView("Home")
    setCategory("All")
    setQuery(draft.trim())
    setVideo()
  }

  function preview(video: Video) {
    setHistory((ids) => (ids.includes(video.id) ? ids : [...ids, video.id]))
    setVideo(video.id)
  }

  function toggleSaved(id: number) {
    setSaved((ids) => (ids.includes(id) ? ids.filter((entry) => entry !== id) : [...ids, id]))
  }

  return (
    <div className="yt-app" data-rail-hidden={effectiveRailHidden} data-watching={!!selected}>
      <YoutubeHeader
        draft={draft}
        setDraft={setDraft}
        onSearch={search}
        onMenu={() =>
          selected ? setWatchMenu((open) => !open) : setRailHidden((hidden) => !hidden)
        }
        railHidden={effectiveRailHidden}
        onHome={() => navigate("Home")}
        onPersonal={() => navigate("Your channel")}
        compactWatch={!!selected}
        onCompactSearch={() => setWatchMenu(false)}
      />
      <YoutubeSidebar active={view} hidden={effectiveRailHidden} onNavigate={navigate} />
      {selected && watchMenu && (
        <Button
          variant="ghost"
          className="yt-watch-backdrop"
          aria-label="Close YouTube sidebar"
          onClick={() => setWatchMenu(false)}
        />
      )}
      <main aria-label="YouTube recreation" className="yt-main" ref={main}>
        {selected ? (
          <YoutubeWatch
            key={selected.id}
            video={selected}
            theater={theater}
            onTheater={() => setTheater((enabled) => !enabled)}
            reaction={reactions[selected.id]}
            onReact={(choice) => toggleReaction(selected.id, choice)}
            saved={saved.includes(selected.id)}
            onSave={() => toggleSaved(selected.id)}
            subscribed={subscribed.includes(selected.channel)}
            onSubscribe={() =>
              setSubscribed((channels) =>
                channels.includes(selected.channel)
                  ? channels.filter((channel) => channel !== selected.channel)
                  : [...channels, selected.channel],
              )
            }
            onOpen={preview}
            onChannel={() => navigate(`channel:${selected.channel}`)}
            comments={comments[selected.id] ?? []}
            onComment={(comment) =>
              setComments((current) => ({
                ...current,
                [selected.id]: [...(current[selected.id] ?? []), comment],
              }))
            }
          />
        ) : (
          <>
            {view === "Home" && !query && (
              <YoutubeTopics category={category} onSelect={setCategory} />
            )}
            {(query || view !== "Home") && (
              <div className="yt-view-heading">
                <h1>{query ? `Results for “${query}”` : viewTitle(view)}</h1>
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
                    onLike={() => toggleReaction(video.id, "like")}
                    isLiked={reactions[video.id] === "like"}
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
                        : view === "Downloads"
                          ? "Downloads are unavailable in this preview."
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
