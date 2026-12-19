export const recreationsIndexPath = "/recreations"

export const recreations = [
  {
    id: "youtube",
    name: "YouTube",
    title: "Home feed",
    description: "A video discovery surface with a browse feed, topic filters, and search.",
    profile: "neutral",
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
] as const

export type Recreation = (typeof recreations)[number]
export type RecreationId = Recreation["id"]

export function recreationPath(id: RecreationId) {
  return `${recreationsIndexPath}/${id}`
}

export function isRecreationsPath(pathname: string) {
  return pathname === recreationsIndexPath || pathname.startsWith(recreationsIndexPath + "/")
}
