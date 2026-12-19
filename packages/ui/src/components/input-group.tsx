"use client"

import * as React from "react"
import type { RecipeVariants } from "@amenus/ui/system/recipes/define"
import { inputGroupRecipe } from "@amenus/ui/system/recipes/input-group"
import { cn } from "@amenus/ui/lib/utils"
import { fieldVariants, type FieldSize } from "@amenus/ui/system/recipes/hooks"

import { Button } from "@amenus/ui/components/button"
import { Input } from "@amenus/ui/components/input"
import { Textarea } from "@amenus/ui/components/textarea"

function InputGroup({
  className,
  variant = "default",
  size,
  ...props
}: React.ComponentProps<"div"> & { variant?: "default" | "composer"; size?: FieldSize }) {
  return (
    <div
      data-slot="input-group"
      data-variant={variant}
      role="group"
      className={cn(
        "group/input-group",
        fieldVariants({ size, surface: variant === "composer" ? "composer" : "group" }),
        className,
      )}
      {...props}
    />
  )
}

function InputGroupAddon({
  className,
  align = inputGroupRecipe.defaults.align,
  ...props
}: React.ComponentProps<"div"> & RecipeVariants<typeof inputGroupRecipe>) {
  return (
    <div
      role="group"
      data-slot="input-group-addon"
      data-align={align}
      className={cn("ui-field-text", className)}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("button")) {
          return
        }
        e.currentTarget.parentElement
          ?.querySelector<HTMLInputElement | HTMLTextAreaElement>("input, textarea")
          ?.focus()
      }}
      {...props}
    />
  )
}

function InputGroupButton({
  className,
  type = "button",
  variant = "ghost",
  size = "xs",
  ...props
}: React.ComponentProps<typeof Button>) {
  return (
    <Button
      type={type}
      size={size}
      variant={variant}
      className={cn("ui-input-group-button", className)}
      {...props}
    />
  )
}

function InputGroupText({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="input-group-text" className={cn("ui-field-text", className)} {...props} />
}

function InputGroupInput({ className, ...props }: React.ComponentProps<typeof Input>) {
  return <Input data-slot="input-group-control" className={className} {...props} />
}

function InputGroupTextarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return <Textarea data-slot="input-group-control" className={className} {...props} />
}

export {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupText,
  InputGroupInput,
  InputGroupTextarea,
}
