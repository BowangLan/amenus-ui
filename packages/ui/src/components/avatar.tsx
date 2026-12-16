import * as React from "react"
import { Avatar as AvatarPrimitive } from "@base-ui/react/avatar"
import { cn } from "@amenus/ui/lib/utils"

function Avatar({
  className,
  size = "default",
  ...props
}: AvatarPrimitive.Root.Props & {
  size?: "default" | "sm" | "lg"
}) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      data-size={size}
      className={cn(
        "group/avatar relative flex size-(--ui-avatar) shrink-0 rounded-full select-none after:absolute after:inset-0 after:rounded-full after:border after:border-border after:mix-blend-darken data-[size=lg]:size-(--ui-avatar-lg) data-[size=sm]:size-(--ui-avatar-sm) dark:after:mix-blend-lighten",
        className,
      )}
      {...props}
    />
  )
}

function AvatarImage({ className, ...props }: AvatarPrimitive.Image.Props) {
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      className={cn("aspect-square size-full rounded-full object-cover", className)}
      {...props}
    />
  )
}

function AvatarFallback({
  className,
  colorIndex,
  ...props
}: AvatarPrimitive.Fallback.Props & { colorIndex?: number }) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(
        "flex size-full items-center justify-center rounded-full bg-muted text-(length:--ui-avatar-text) font-medium text-foreground leading-none group-data-[size=sm]/avatar:text-(length:--ui-avatar-text-sm) group-data-[size=lg]/avatar:text-(length:--ui-avatar-text-lg)",
        colorIndex !== undefined &&
          ["bg-(--ui-avatar-1)", "bg-(--ui-avatar-2)", "bg-(--ui-avatar-3)"][
            ((colorIndex % 3) + 3) % 3
          ],
        className,
      )}
      {...props}
    />
  )
}

function AvatarBadge({
  className,
  online,
  ...props
}: React.ComponentProps<"span"> & { online?: boolean }) {
  return (
    <span
      data-slot="avatar-badge"
      className={cn(
        "absolute right-0 bottom-0 z-10 inline-flex items-center justify-center rounded-full bg-primary text-primary-foreground bg-blend-color ring-2 ring-background select-none",
        "group-data-[size=sm]/avatar:size-2 group-data-[size=sm]/avatar:[&>svg]:hidden",
        "group-data-[size=default]/avatar:size-2 group-data-[size=default]/avatar:[&>svg]:size-2",
        "group-data-[size=lg]/avatar:size-3 group-data-[size=lg]/avatar:[&>svg]:size-2",
        online &&
          "bg-(--success-solid) in-data-[slot=card]:ring-card group-data-[size=lg]/avatar:size-[30%]",
        className,
      )}
      {...props}
    />
  )
}

function AvatarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar-group"
      className={cn(
        "group/avatar-group flex -space-x-(--ui-avatar-overlap) *:data-[slot=avatar]:ring-(length:--ui-avatar-ring) *:data-[slot=avatar]:ring-background",
        className,
      )}
      {...props}
    />
  )
}

function AvatarGroupCount({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar-group-count"
      className={cn(
        "relative flex size-(--ui-avatar) shrink-0 items-center justify-center rounded-full bg-muted text-(length:--ui-avatar-text) font-medium text-foreground ring-(length:--ui-avatar-ring) ring-background leading-none group-has-data-[size=lg]/avatar-group:text-(length:--ui-avatar-text-lg) group-has-data-[size=sm]/avatar-group:text-(length:--ui-avatar-text-sm) group-has-data-[size=lg]/avatar-group:size-(--ui-avatar-lg) group-has-data-[size=sm]/avatar-group:size-(--ui-avatar-sm) [&>svg]:size-4 group-has-data-[size=lg]/avatar-group:[&>svg]:size-5 group-has-data-[size=sm]/avatar-group:[&>svg]:size-3",
        className,
      )}
      {...props}
    />
  )
}

function AvatarButton({ className, ...props }: React.ComponentProps<"button">) {
  return (
    <button
      data-slot="avatar-button"
      type="button"
      className={cn(
        "flex min-w-0 items-center gap-(--ui-space-row) rounded-md text-start focus-visible:outline-ring",
        className,
      )}
      {...props}
    />
  )
}

function AvatarDetails({ name, description }: { name: string; description: string }) {
  return (
    <span data-slot="avatar-details" className="block min-w-0">
      <span className="block truncate font-medium">{name}</span>
      <span className="block truncate text-xs text-muted-foreground">{description}</span>
    </span>
  )
}

export {
  AvatarButton,
  AvatarDetails,
  Avatar,
  AvatarImage,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarBadge,
}
