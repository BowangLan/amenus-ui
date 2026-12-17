import { memo, useRef } from "react"
import { SidebarProvider } from "@amenus/ui/components/sidebar"
import BlockGallery from "../../components/showcase/block-gallery"
import { ComponentExamples } from "../../components/showcase/component-detail-page"
import { getItemById } from "../../components/showcase"

export const LivePreview = memo(function LivePreview({ id }: { id: string }) {
  const link = useRef<string | null>(null)
  const item = getItemById(id)
  return (
    <SidebarProvider className="contents">
      {/* Contain absolutely positioned labels within the scrolling preview. */}
      <main
        aria-label="Live preview"
        className="@container relative min-w-0 overflow-auto bg-muted/30"
      >
        {item ? (
          <div className="mx-auto max-w-4xl p-4 lg:p-6">
            <div className="ui-content-frame overflow-x-auto rounded-xl bg-background">
              <ComponentExamples item={item} />
            </div>
          </div>
        ) : (
          <BlockGallery returnLink={link} query="" onClear={() => {}} />
        )}
      </main>
    </SidebarProvider>
  )
})
