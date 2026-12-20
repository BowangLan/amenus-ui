import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import type { RecipeVariants } from "@amenus/ui/system/recipes/define"
import { contentPrimitivesRecipe } from "@amenus/ui/system/recipes/content-primitives"

function Marker({
  className,
  variant = contentPrimitivesRecipe.defaults.variant,
  render,
  ...props
}: useRender.ComponentProps<"div"> & RecipeVariants<typeof contentPrimitivesRecipe>) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className,
      },
      props,
    ),
    render,
    state: {
      slot: "marker",
      variant,
    },
  })
}

function MarkerIcon({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="marker-icon" aria-hidden="true" className={className} {...props} />
}

function MarkerContent({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="marker-content" className={className} {...props} />
}

export { Marker, MarkerIcon, MarkerContent }
