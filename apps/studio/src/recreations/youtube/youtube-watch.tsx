import { useRef, useState } from "react"
import { Avatar, AvatarFallback } from "@amenus/ui/components/avatar"
import { Badge } from "@amenus/ui/components/badge"
import { Button } from "@amenus/ui/components/button"
import { ButtonGroup, ButtonGroupSeparator } from "@amenus/ui/components/button-group"
import { Card } from "@amenus/ui/components/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@amenus/ui/components/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@amenus/ui/components/dropdown-menu"
import { Input } from "@amenus/ui/components/input"
import {
  Copy,
  Folder,
  MessageSquare,
  MoreHorizontal,
  Share,
  SlidersHorizontal,
} from "@amenus/ui/lib/icons"
import { videos, type Video } from "./videos"
import { watchDetails } from "./watch-data"
import { YoutubePlayer } from "./youtube-player"
import "./watch.css"

type Reaction = "like" | "dislike"
type WatchProps = {
  video: Video
  theater: boolean
  onTheater: () => void
  reaction?: Reaction
  onReact: (choice: Reaction) => void
  saved: boolean
  onSave: () => void
  subscribed: boolean
  onSubscribe: () => void
  onOpen: (video: Video) => void
  onChannel: () => void
  comments: readonly string[]
  onComment: (comment: string) => void
}
const details: Record<number, readonly [string, string, string, string]> = watchDetails

function Thumb({ down = false }: { down?: boolean }) {
  return (
    <svg
      data-ui-icon=""
      aria-hidden="true"
      className={down ? "yt-thumb-down" : undefined}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M7 10v10M2.5 10h5l4.6-7c1.5 0 2.6 1.3 2.3 2.8L13.5 9h5.1c1.6 0 2.8 1.4 2.5 3l-1 5.7c-.2 1.4-1.4 2.3-2.7 2.3H2.5z" />
    </svg>
  )
}

function WatchShare() {
  const [copied, setCopied] = useState(false)
  const [shareUrl, setShareUrl] = useState("")
  return (
    <Dialog
      onOpenChange={(open) => {
        if (open) {
          setShareUrl(window.location.href)
          setCopied(false)
        }
      }}
    >
      <DialogTrigger render={<Button variant="secondary" radiusRole="action" />}>
        <Share /> Share
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Share</DialogTitle>
          <DialogDescription>Link to this watch page in Amenus Studio.</DialogDescription>
        </DialogHeader>
        <div className="yt-share-row">
          <Input
            aria-label="Watch link"
            readOnly
            value={shareUrl}
            onFocus={(event) => event.currentTarget.select()}
          />
          <Button
            onClick={() => {
              if (navigator.clipboard)
                void navigator.clipboard
                  .writeText(shareUrl)
                  .then(() => setCopied(true))
                  .catch(() => {})
            }}
          >
            <Copy /> {copied ? "Copied" : "Copy"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function WatchComments({
  first,
  comments,
  onComment,
  headingRef,
}: Pick<WatchProps, "comments" | "onComment"> & {
  first: string
  headingRef: React.Ref<HTMLHeadingElement>
}) {
  const [draft, setDraft] = useState("")
  const [sort, setSort] = useState("Top comments")
  const [liked, setLiked] = useState<string[]>([])
  const entries = [
    { id: "first", name: "@sloane", age: "2 days ago", color: 1, body: first, likes: 28 },
    {
      id: "second",
      name: "@ari.r",
      age: "1 day ago",
      color: 3,
      body: "Really enjoyed this one. Glad it landed in my recommendations.",
      likes: 12,
    },
  ]
  const own = comments
    .map((body, index) => ({
      id: `own-${index}`,
      name: "@you",
      age: "Just now",
      color: 2,
      body,
      likes: 0,
    }))
    .reverse()
  const ordered =
    sort === "Newest first" ? [...own, ...[...entries].reverse()] : [...entries, ...own]

  return (
    <section className="yt-comments" aria-labelledby="yt-comments-heading">
      <div className="yt-comments-heading">
        <h2 id="yt-comments-heading" ref={headingRef} tabIndex={-1}>
          {ordered.length} Comments
        </h2>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="ghost" aria-label="Sort comments" />}>
            <SlidersHorizontal /> Sort by
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
              <DropdownMenuRadioItem value="Top comments">Top comments</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="Newest first">Newest first</DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <form
        className="yt-comment"
        onSubmit={(event) => {
          event.preventDefault()
          if (!draft.trim()) return
          onComment(draft.trim())
          setDraft("")
          setSort("Newest first")
        }}
      >
        <Avatar aria-hidden="true">
          <AvatarFallback colorIndex={2}>J</AvatarFallback>
        </Avatar>
        <div className="yt-comment-form">
          <Input
            aria-label="Add a comment"
            placeholder="Add a comment…"
            value={draft}
            maxLength={1000}
            onChange={(event) => setDraft(event.target.value)}
          />
          {draft && (
            <div className="yt-comment-form-actions">
              <Button type="button" variant="ghost" onClick={() => setDraft("")}>
                Cancel
              </Button>
              <Button type="submit" disabled={!draft.trim()}>
                Comment
              </Button>
            </div>
          )}
        </div>
      </form>
      <ul aria-label="Comments" className="yt-comment-list">
        {ordered.map(({ id, name, age, color, body, likes }) => (
          <li className="yt-comment" key={id}>
            <Avatar aria-hidden="true">
              <AvatarFallback colorIndex={color}>{name[1]?.toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="yt-comment-copy">
              <p>
                <strong>{name}</strong> <span>{age}</span>
              </p>
              <p>{body}</p>
              <Button
                variant="ghost"
                size="sm"
                aria-label={`Like comment by ${name}`}
                aria-pressed={liked.includes(id)}
                onClick={() =>
                  setLiked((ids) =>
                    ids.includes(id) ? ids.filter((value) => value !== id) : [...ids, id],
                  )
                }
              >
                <Thumb /> {likes + Number(liked.includes(id))}
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

function RelatedVideos({
  related,
  video,
  onOpen,
}: Pick<WatchProps, "video" | "onOpen"> & { related: readonly Video[] }) {
  const [topic, setTopic] = useState("All")
  const options = ["All", video.category, "Recently uploaded"]
  const shown =
    topic === video.category
      ? related.filter((entry) => entry.category === topic)
      : topic === "Recently uploaded"
        ? related.filter((entry) => entry.age.includes("day"))
        : related
  return (
    <aside className="yt-related" aria-label="Recommended videos">
      <fieldset className="yt-related-topics" aria-label="Recommendation filters">
        {options.map((name) => (
          <Button
            key={name}
            radiusRole="picker"
            variant={name === topic ? "default" : "secondary"}
            aria-pressed={name === topic}
            onClick={() => setTopic(name)}
          >
            {name}
          </Button>
        ))}
      </fieldset>
      <ul className="yt-related-list">
        {shown.map((entry) => (
          <li className="yt-related-item" key={entry.id}>
            <Button
              variant="ghost"
              className="yt-related-link"
              aria-label={`Watch ${entry.title}`}
              onClick={() => onOpen(entry)}
            >
              <span className="yt-related-thumbnail">
                <img src={entry.image} alt="" width="168" height="94" loading="lazy" />
                <Badge className="yt-duration">{entry.duration}</Badge>
              </span>
              <span className="yt-related-copy">
                <strong>{entry.title}</strong>
                <span>{entry.channel}</span>
                <span>
                  {entry.views} views · {entry.age}
                </span>
              </span>
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    className="yt-video-menu"
                    aria-label={`More actions for ${entry.title}`}
                  />
                }
              >
                <MoreHorizontal />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onOpen(entry)}>Watch video</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </li>
        ))}
        {!shown.length && <li className="yt-related-empty">No more videos in this topic.</li>}
      </ul>
    </aside>
  )
}

export function YoutubeWatch({
  video,
  theater,
  onTheater,
  reaction,
  onReact,
  saved,
  onSave,
  subscribed,
  onSubscribe,
  onOpen,
  onChannel,
  comments,
  onComment,
}: WatchProps) {
  const [descriptionExpanded, setDescriptionExpanded] = useState(false)
  const commentsHeading = useRef<HTMLHeadingElement>(null)
  const [subscribers, likes, description, first] = details[video.id]!
  const related = videos
    .filter((entry) => entry.id !== video.id)
    .sort((a, b) => Number(b.category === video.category) - Number(a.category === video.category))

  return (
    <div className="yt-watch" data-theater={theater}>
      <YoutubePlayer
        video={video}
        theater={theater}
        onTheater={onTheater}
        onNext={() => onOpen(related[0]!)}
      />
      <section className="yt-watch-details" aria-labelledby="yt-watch-title">
        <h1 id="yt-watch-title">{video.title}</h1>
        <div className="yt-watch-actions">
          <div className="yt-watch-channel">
            <Button variant="ghost" className="yt-watch-channel-link" onClick={onChannel}>
              <Avatar aria-hidden="true">
                <AvatarFallback colorIndex={video.id}>{video.channel[0]}</AvatarFallback>
              </Avatar>
              <span>
                <strong>{video.channel}</strong>
                <small>{subscribers} subscribers</small>
              </span>
            </Button>
            <Button
              variant={subscribed ? "secondary" : "default"}
              radiusRole="action"
              aria-pressed={subscribed}
              onClick={onSubscribe}
            >
              {subscribed ? "Subscribed" : "Subscribe"}
            </Button>
          </div>
          <div className="yt-watch-engagement">
            <ButtonGroup aria-label="Video reactions">
              <Button
                variant="secondary"
                aria-label="Like video"
                radiusRole="action"
                aria-pressed={reaction === "like"}
                onClick={() => onReact("like")}
              >
                <Thumb />
                {likes}
              </Button>
              <ButtonGroupSeparator />
              <Button
                variant="secondary"
                size="icon"
                aria-label="Dislike video"
                radiusRole="action"
                aria-pressed={reaction === "dislike"}
                onClick={() => onReact("dislike")}
              >
                <Thumb down />
              </Button>
            </ButtonGroup>
            <WatchShare />
            <Button variant="secondary" aria-pressed={saved} radiusRole="action" onClick={onSave}>
              <Folder /> {saved ? "Saved" : "Save"}
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    size="icon"
                    variant="secondary"
                    aria-label="More video actions"
                    radiusRole="action"
                  />
                }
              >
                <MoreHorizontal />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={onSave}>
                  {saved ? "Remove from Watch later" : "Save to Watch later"}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={onChannel}>View channel</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        <Card variant="flush" className="yt-description">
          <p>
            <strong>
              {video.views} views · {video.age}
            </strong>
          </p>
          <p>{description}</p>
          <div id="yt-watch-description-more" hidden={!descriptionExpanded}>
            <p>
              From {video.channel} · {video.category}
            </p>
            <p>
              This Studio recreation plays a short, silent clip made from the original fixture
              artwork. The titles, channels, counts, and comments are demo data.
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            aria-expanded={descriptionExpanded}
            aria-controls="yt-watch-description-more"
            onClick={() => setDescriptionExpanded((open) => !open)}
          >
            {descriptionExpanded ? "Show less" : "…more"}
          </Button>
        </Card>
        <Button
          variant="secondary"
          className="yt-comments-shortcut"
          onClick={() => {
            commentsHeading.current?.focus({ preventScroll: true })
            commentsHeading.current?.scrollIntoView({ block: "start" })
          }}
        >
          <MessageSquare /> Comments · {comments.length + 2}
        </Button>
      </section>
      <RelatedVideos video={video} related={related} onOpen={onOpen} />
      <WatchComments
        first={first}
        comments={comments}
        onComment={onComment}
        headingRef={commentsHeading}
      />
    </div>
  )
}
