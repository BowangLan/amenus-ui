import * as React from "react"
import { cn } from "@amenus/ui/lib/utils"

function MessageGroup({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="message-group" className={className} {...props} />
}

function Message({
  className,
  align = "start",
  ...props
}: React.ComponentProps<"div"> & { align?: "start" | "end" }) {
  return (
    <div
      data-slot="message"
      data-align={align}
      className={cn("group/message", className)}
      {...props}
    />
  )
}

function MessageAvatar({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="message-avatar" className={className} {...props} />
}

function MessageContent({
  className,
  grouped,
  ...props
}: React.ComponentProps<"div"> & { grouped?: boolean }) {
  return (
    <div
      data-slot="message-content"
      data-grouped={grouped}
      className={cn(grouped && "ui-message-group", className)}
      {...props}
    />
  )
}

function MessageHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="message-header" className={className} {...props} />
}

function MessageFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="message-footer" className={className} {...props} />
}

export { MessageGroup, Message, MessageAvatar, MessageContent, MessageFooter, MessageHeader }
