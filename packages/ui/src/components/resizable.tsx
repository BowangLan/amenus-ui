"use client"

import * as ResizablePrimitive from "react-resizable-panels"

function ResizablePanelGroup({ className, ...props }: ResizablePrimitive.GroupProps) {
  return (
    <ResizablePrimitive.Group data-slot="resizable-panel-group" className={className} {...props} />
  )
}

function ResizablePanel({
  sidebar,
  className,
  ...props
}: ResizablePrimitive.PanelProps & { sidebar?: boolean }) {
  return (
    <ResizablePrimitive.Panel
      data-slot="resizable-panel"
      data-layout={sidebar ? "sidebar" : undefined}
      className={className}
      {...props}
    />
  )
}

function ResizableHandle({
  withHandle,
  className,
  ...props
}: ResizablePrimitive.SeparatorProps & {
  withHandle?: boolean
}) {
  return (
    <ResizablePrimitive.Separator data-slot="resizable-handle" className={className} {...props}>
      {withHandle && <div data-slot="resizable-grip" />}
    </ResizablePrimitive.Separator>
  )
}

export { ResizableHandle, ResizablePanel, ResizablePanelGroup }
