# Foundation guides (`@amenus/foundation-docs`)

This private workspace package exports the complete, profile-independent documentation for Profile JSON, the translator, and components so any host application (Studio or a public docs site) can mount the pages under its own navigation and routing.

## Exports

- `foundationGroups` — ordered sidebar groups (`Overview` and `System foundations`).
- `foundationPages` — ordered page definitions (`id`, `group`, `title`, `summary`, `keywords`, `sections`, and `Content`).
- `FoundationGroup`, `FoundationGroupId`, `FoundationPage` — TypeScript types.
- `FoundationArticle` — complete responsive article shell with group kicker, `<h1>`, summary lead, on-page section jump bar, and `<page.Content />`.

## Mount in a React app

Add `@amenus/foundation-docs` and `@amenus/ui` as `workspace:*` dependencies. Use React 19 and a bundler that transpiles TSX workspace sources. Import the Amenus core stylesheet and the docs Tailwind `@source` directive once:

```css
@import "@amenus/ui/core.css";
@import "@amenus/foundation-docs/source.css";
@source "./";
```

The core stylesheet provides neutral defaults. For named profiles, import their generated stylesheets as described in the [design system guide](../../docs/design-systems.md). A runtime JSON profile can also wrap the article in `DesignSystem`.

Map your route parameter to `page.id` and build sidebar navigation from `foundationGroups` and `foundationPages`:

```tsx
import { FoundationArticle, foundationGroups, foundationPages } from "@amenus/foundation-docs"

export function Guide({ slug }: { slug: string }) {
  const page = foundationPages.find((entry) => entry.id === slug)
  if (!page) return <p>Guide unavailable.</p>
  return <FoundationArticle key={page.id} page={page} />
}

export function GuideNav() {
  return (
    <nav aria-label="Foundation docs">
      {foundationGroups.map((group) => (
        <section key={group.id}>
          <h2>{group.label}</h2>
          <ul>
            {foundationPages
              .filter((page) => page.group === group.id)
              .map((page) => (
                <li key={page.id}>
                  <a href={`/docs/${page.id}`}>{page.title}</a>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </nav>
  )
}
```

Interactive examples rely on client state and event handlers. In a React Server Components host, keep the slug lookup and `FoundationArticle` inside a `"use client"` wrapper. Copy buttons use the Clipboard API on localhost or HTTPS.
