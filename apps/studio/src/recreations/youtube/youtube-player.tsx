import { useRef, useState } from "react"
import { Button } from "@amenus/ui/components/button"
import { Slider } from "@amenus/ui/components/slider"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@amenus/ui/components/dropdown-menu"
import { Settings } from "@amenus/ui/lib/icons"
import type { Video } from "./videos"

const sourceUrls = import.meta.glob<string>("./clips/*.webm", {
  eager: true,
  import: "default",
  query: "?url",
})

const paths = {
  play: "M8 5v14l11-7z",
  pause: "M8 5v14m8-14v14",
  next: "m5 5 10 7-10 7zM19 5v14",
  theater: "M3 6h18v12H3z",
  fullscreen: "M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6",
} as const

function PlayerIcon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      data-ui-icon=""
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill={name === "play" ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={name === "pause" ? 3 : 1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  )
}

function timeLabel(seconds: number) {
  const rounded = Math.floor(seconds)
  return `${Math.floor(rounded / 60)}:${String(rounded % 60).padStart(2, "0")}`
}

export function YoutubePlayer({
  video,
  theater,
  onTheater,
  onNext,
}: {
  video: Video
  theater: boolean
  onTheater: () => void
  onNext: () => void
}) {
  const root = useRef<HTMLElement>(null)
  const media = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [duration, setDuration] = useState(0)
  const [speed, setSpeed] = useState("1")
  const [error, setError] = useState("")
  function togglePlayback() {
    const element = media.current
    if (!element) return
    if (element.paused) {
      void element.play().catch((reason: unknown) => {
        if (!(reason instanceof DOMException && reason.name === "AbortError")) {
          setError("This demo clip couldn’t play.")
        }
      })
    } else {
      element.pause()
    }
  }
  function toggleFullscreen() {
    if (document.fullscreenElement === root.current) void document.exitFullscreen().catch(() => {})
    else if (root.current?.requestFullscreen) void root.current.requestFullscreen().catch(() => {})
    else if (media.current) {
      // Older iOS Safari supports fullscreen on video, rather than on its wrapper.
      const videoElement = media.current as HTMLVideoElement & {
        webkitEnterFullscreen?: () => void
      }
      videoElement.webkitEnterFullscreen?.()
    }
  }

  return (
    <section className="yt-player" ref={root} aria-label="Video player">
      {/* oxlint-disable-next-line jsx-a11y/media-has-caption -- The clip has no audio or spoken content. */}
      <video
        ref={media}
        src={sourceUrls[`./clips/${video.id}.webm`]}
        poster={video.image}
        preload="metadata"
        playsInline
        aria-label={`Silent demo clip: ${video.title}`}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onTimeUpdate={(event) => setElapsed(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
        onError={() => setError("This demo clip couldn’t load.")}
      />
      {!playing && !error && (
        <Button
          className="yt-player-start"
          size="icon-lg"
          aria-label={elapsed ? "Resume demo clip" : "Play demo clip"}
          onClick={togglePlayback}
        >
          <PlayerIcon name="play" />
        </Button>
      )}
      {error && <output className="yt-player-error">{error}</output>}
      <div className="yt-player-controls">
        <Slider
          min={0}
          max={duration || 1}
          step={0.05}
          disabled={!duration}
          value={elapsed}
          getAriaLabel={() => "Seek video"}
          onValueChange={(value) => {
            if (typeof value === "number" && media.current) {
              media.current.currentTime = value
              setElapsed(value)
            }
          }}
        />
        <div className="yt-player-toolbar">
          <Button
            size="icon-sm"
            variant="ghost"
            aria-label={playing ? "Pause" : "Play"}
            disabled={!!error}
            onClick={togglePlayback}
          >
            <PlayerIcon name={playing ? "pause" : "play"} />
          </Button>
          <Button size="icon-sm" variant="ghost" aria-label="Next video" onClick={onNext}>
            <PlayerIcon name="next" />
          </Button>
          <span className="yt-player-time">
            {timeLabel(elapsed)} / {timeLabel(duration)}
          </span>
          <span className="yt-player-demo">Silent demo</span>
          <div className="yt-player-modes">
            <DropdownMenu>
              <DropdownMenuTrigger
                render={<Button size="icon-sm" variant="ghost" aria-label="Playback settings" />}
              >
                <Settings />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuRadioGroup
                  value={speed}
                  onValueChange={(value) => {
                    if (media.current) media.current.playbackRate = Number(value)
                    setSpeed(value)
                  }}
                >
                  {["0.75", "1", "1.25", "1.5", "2"].map((rate) => (
                    <DropdownMenuRadioItem key={rate} value={rate}>
                      {rate === "1" ? "Normal speed" : `${rate}× speed`}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button
              className="yt-player-theater"
              size="icon-sm"
              variant="ghost"
              aria-pressed={theater}
              aria-label="Theater mode"
              onClick={onTheater}
            >
              <PlayerIcon name="theater" />
            </Button>
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label="Full screen"
              onClick={toggleFullscreen}
            >
              <PlayerIcon name="fullscreen" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
