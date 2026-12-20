import * as React from "react"
import { Avatar as AvatarPrimitive } from "@base-ui/react/avatar"
import type { RecipeVariants } from "@amenus/ui/system/recipes/define"
import type { avatarRecipe } from "@amenus/ui/system/recipes/avatar"

function Avatar({
  className,
  size = "default",
  ...props
}: AvatarPrimitive.Root.Props & Pick<RecipeVariants<typeof avatarRecipe>, "size">) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      data-size={size ?? undefined}
      className={className}
      {...props}
    />
  )
}

function AvatarImage({ className, ...props }: AvatarPrimitive.Image.Props) {
  return <AvatarPrimitive.Image data-slot="avatar-image" className={className} {...props} />
}

function AvatarFallback({
  className,
  colorIndex,
  ...props
}: AvatarPrimitive.Fallback.Props & { colorIndex?: number }) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      data-tint={colorIndex === undefined ? undefined : ["1", "2", "3"][((colorIndex % 3) + 3) % 3]}
      className={className}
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
      data-online={online || undefined}
      className={className}
      {...props}
    />
  )
}

function AvatarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="avatar-group" className={className} {...props} />
}

function AvatarGroupCount({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="avatar-group-count" className={className} {...props} />
}

function AvatarButton({ className, ...props }: React.ComponentProps<"button">) {
  return (
    <button
      data-slot="avatar-button"
      data-recipe-avatar-button=""
      type="button"
      className={className}
      {...props}
    />
  )
}

function AvatarDetails({ name, description }: { name: string; description: string }) {
  return (
    <span data-slot="avatar-details">
      <span data-slot="avatar-name">{name}</span>
      <span data-slot="avatar-description">{description}</span>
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
