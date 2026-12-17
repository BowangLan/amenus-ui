import { StrictMode } from "react"
import { renderToString } from "react-dom/server"

import { App } from "./app"

function decodeHtmlAttr(value: string): string {
  return value
    .replaceAll("&amp;", "&")
    .replaceAll("&gt;", ">")
    .replaceAll("&lt;", "<")
    .replaceAll("&quot;", '"')
    .replaceAll("&#x27;", "'")
    .replaceAll("&#39;", "'")
}

export function renderHome({
  dark = true,
  system = "neutral",
}: {
  dark?: boolean
  system?: string
} = {}) {
  const html = renderToString(
    <StrictMode>
      <App initialPath="/" initialDark={dark} initialSystem={system} />
    </StrictMode>,
  )
  const usedClasses = new Set<string>()
  for (const match of html.matchAll(/\bclass="([^"]+)"/g)) {
    const decoded = decodeHtmlAttr(match[1]!)
    for (const token of decoded.split(/\s+/)) {
      if (token) usedClasses.add(token)
    }
  }
  return { html, usedClasses: [...usedClasses] }
}
