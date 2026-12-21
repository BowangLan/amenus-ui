"use client"

import { createContext, createElement, useContext, useState, type ReactNode } from "react"

export interface Transfer {
  id: number
  name: string
  category: string
  tracker: string
  status: "Downloading" | "Paused" | "Queued" | "Seeding" | "Completed"
  progress: number
  size: number
  download: number
  upload: number
  seeds: number
  peers: number
  eta: number
  ratio: number
}

// Decimal MB, MB/s and minutes. These fixtures never initiate network requests.
const fixtures: Transfer[] = [
  {
    id: 1,
    name: "Arch Linux 2026.12.01",
    category: "Linux",
    tracker: "eu.org",
    status: "Downloading",
    progress: 64.3,
    size: 1331,
    download: 4.4,
    upload: 0.188,
    seeds: 409,
    peers: 22,
    eta: 1,
    ratio: 0.03,
  },
  {
    id: 2,
    name: "OpenStreetMap — Europe extract",
    category: "No category",
    tracker: "opentrackr.org",
    status: "Downloading",
    progress: 22,
    size: 4000,
    download: 1.8,
    upload: 0.0445,
    seeds: 72,
    peers: 9,
    eta: 28,
    ratio: 0,
  },
  {
    id: 3,
    name: "Kdenlive — editing lessons",
    category: "Video",
    tracker: "eu.org",
    status: "Downloading",
    progress: 7,
    size: 6370,
    download: 1.3,
    upload: 0,
    seeds: 418,
    peers: 6,
    eta: 76,
    ratio: 0,
  },
  {
    id: 4,
    name: "Fedora Workstation 43 Live",
    category: "Linux",
    tracker: "stealth.si",
    status: "Queued",
    progress: 0,
    size: 2400,
    download: 0,
    upload: 0,
    seeds: 0,
    peers: 0,
    eta: Infinity,
    ratio: 0,
  },
  {
    id: 5,
    name: "Freesound — nature sounds",
    category: "No category",
    tracker: "stealth.si",
    status: "Paused",
    progress: 41,
    size: 922,
    download: 0,
    upload: 0,
    seeds: 0,
    peers: 0,
    eta: Infinity,
    ratio: 0.02,
  },
  {
    id: 6,
    name: "Godot 4.5 — demo projects",
    category: "Linux",
    tracker: "opentrackr.org",
    status: "Seeding",
    progress: 100,
    size: 1700,
    download: 0,
    upload: 0.405,
    seeds: 308,
    peers: 2,
    eta: 0,
    ratio: 0.8,
  },
  {
    id: 7,
    name: "Sintel 4K",
    category: "Video",
    tracker: "eu.org",
    status: "Seeding",
    progress: 100,
    size: 4400,
    download: 0,
    upload: 0.702,
    seeds: 66,
    peers: 3,
    eta: 0,
    ratio: 0.71,
  },
  {
    id: 8,
    name: "Big Buck Bunny 60fps",
    category: "Video",
    tracker: "eu.org",
    status: "Completed",
    progress: 100,
    size: 870,
    download: 0,
    upload: 0,
    seeds: 0,
    peers: 0,
    eta: 0,
    ratio: 2,
  },
]

export function formatSize(mb: number) {
  return mb >= 1000 ? `${(mb / 1000).toFixed(1)} GB` : `${Math.round(mb)} MB`
}

export function formatRate(mb: number) {
  return mb > 0 && mb < 1 ? `${Number((mb * 1000).toFixed(1))} KB/s` : `${mb.toFixed(1)} MB/s`
}

/** A deterministic sample of piece locations, with contiguous runs and occasional gaps. */
export function pieceSample(t: Transfer, length = 256) {
  const sample = Array.from({ length: Math.min(Math.ceil(t.size / 4), length) }, (_, i) => i)
  return sample.map((i) => Number((i * 7 + (i % 11) * 13 + t.id * 31) % 101 < t.progress * 1.01))
}

export function matchesFilter(row: Transfer, filter: string) {
  switch (filter) {
    case "All":
      return true
    case "Active":
      return row.status === "Downloading" || row.status === "Seeding"
    case "Waiting":
      return row.status === "Paused" || row.status === "Queued"
    case "Done":
      return row.progress === 100
    default:
      return [row.category, row.tracker, row.status].includes(filter)
  }
}

type Action = "Start" | "Pause" | "Remove" | "Add torrent" | "Link" | "Move up" | "Move down"

function useTransferState() {
  const [rows, setRows] = useState(fixtures)
  const [id, setId] = useState(1)
  const [filter, setFilter] = useState("All")
  const [category, setCategory] = useState("All categories")
  const [query, setQuery] = useState("")
  const [view, setView] = useState<"Torrents" | "Stats">("Torrents")
  const [inspector, setInspector] = useState(true)
  const visible = rows.filter(
    (row) =>
      matchesFilter(row, filter) &&
      (category === "All categories" || row.category === category) &&
      row.name.toLowerCase().includes(query.trim().toLowerCase()),
  )
  const selected = visible.find((row) => row.id === id) ?? visible[0]

  function select(next: number) {
    setId(next)
    setInspector(true)
  }
  function act(action: Action, name?: string) {
    if (action === "Add torrent" || action === "Link") {
      const next = Math.max(8, ...rows.map((row) => row.id)) + 1
      setRows([
        ...rows,
        {
          ...fixtures[3]!,
          id: next,
          name: name?.trim() || `New transfer ${next}`,
          category: "No category",
        },
      ])
      setQuery("")
      setCategory("All categories")
      setFilter("All")
      setView("Torrents")
      select(next)
      return
    }
    if (!selected) return
    if (action === "Remove") {
      setRows(rows.filter((row) => row !== selected))
      return
    }
    if (action === "Move up" || action === "Move down") {
      const target = visible[visible.indexOf(selected) + (action === "Move up" ? -1 : 1)]
      if (target)
        setRows(rows.map((row) => (row === selected ? target : row === target ? selected : row)))
      return
    }
    const complete = selected.progress === 100
    const paused = action === "Pause"
    const original = fixtures.find((row) => row.id === selected.id)
    const download = paused || complete ? 0 : original?.download || 1
    const updated: Transfer = {
      ...selected,
      status: paused ? "Paused" : complete ? "Seeding" : "Downloading",
      download,
      upload: paused ? 0 : original?.upload || (complete ? 0.25 : 0),
      eta: complete
        ? 0
        : download
          ? Math.ceil(((1 - selected.progress / 100) * selected.size) / download / 60)
          : Infinity,
    }
    setRows(rows.map((row) => (row === selected ? updated : row)))
  }
  return {
    rows,
    visible,
    selected,
    select,
    act,
    filter,
    setFilter,
    category,
    setCategory,
    query,
    setQuery,
    view,
    setView,
    inspector,
    setInspector,
    download: rows.reduce((sum, row) => sum + row.download, 0),
    upload: rows.reduce((sum, row) => sum + row.upload, 0),
  }
}

const TransferContext = createContext<ReturnType<typeof useTransferState> | null>(null)

export function TransferProvider({ children }: { children: ReactNode }) {
  return createElement(TransferContext.Provider, { value: useTransferState() }, children)
}

// A standalone gallery preview has its own data. Composed blocks share a selection.
export function useTransfers() {
  const local = useTransferState()
  return useContext(TransferContext) ?? local
}
