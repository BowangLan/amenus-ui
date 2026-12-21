export const recreationsIndexPath = "/recreations"

export const recreations = [
  {
    id: "youtube",
    name: "YouTube",
    title: "Home feed",
    description: "A video discovery surface with a browse feed, topic filters, and search.",
    profile: "youtube",
    scheme: "light",
    reference: "https://www.youtube.com/",
  },
  {
    id: "linear",
    name: "Linear",
    title: "Issues workspace",
    description:
      "An issue tracker with a compact workspace sidebar, grouped issues, and detail views.",
    profile: "linear",
    scheme: "dark",
    reference: "https://linear.app/docs/issue-views",
  },
  {
    id: "classic",
    name: "Classic",
    title: "BoltTorrent transfer monitor",
    description: "Filter a queue, manage transfers and resize a tabbed inspector.",
    profile: "neutral",
    scheme: "dark",
    reference: "BoltTorrent screenshot 1095.png",
  },
  {
    id: "tablo",
    name: "Tablo",
    title: "BoltTorrent dashboard",
    description: "Track throughput, browse transfers and inspect a selected download.",
    profile: "neutral",
    scheme: "dark",
    reference: "BoltTorrent screenshot 1095.png",
  },
] as const

export type Recreation = (typeof recreations)[number]
export type RecreationId = Recreation["id"]

export function recreationPath(id: RecreationId) {
  return `${recreationsIndexPath}/${id}`
}

export function isRecreationsPath(pathname: string) {
  return pathname === recreationsIndexPath || pathname.startsWith(recreationsIndexPath + "/")
}
