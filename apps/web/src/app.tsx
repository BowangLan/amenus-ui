import { StatusBadge } from "@amenus/ui/components/status-badge"

export function App() {
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-16 sm:px-10 sm:py-24">
      <header className="border-b pb-10">
        <h1 className="text-5xl font-semibold tracking-tight sm:text-6xl">Amenus UI</h1>
        <p className="text-muted-foreground mt-4">Components for shadcn projects.</p>
        <a
          className="mt-6 inline-block text-sm font-medium underline underline-offset-4"
          href="/r/registry.json"
        >
          Registry catalog
        </a>
      </header>
      <section aria-labelledby="status-badge" className="pt-10">
        <h2 id="status-badge" className="text-xl font-semibold tracking-tight">
          Status Badge
        </h2>
        <div className="my-5 flex flex-wrap gap-2">
          <StatusBadge>Draft</StatusBadge>
          <StatusBadge tone="success">Published</StatusBadge>
          <StatusBadge tone="warning">Pending</StatusBadge>
        </div>
        <a className="text-sm font-medium underline underline-offset-4" href="/r/status-badge.json">
          Status Badge registry item
        </a>
      </section>
    </main>
  )
}
