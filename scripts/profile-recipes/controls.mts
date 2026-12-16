import type { Recipe } from "../profile-compiler.mts"

// Keep labeled buttons independent of icon-only controls and toggles.
export const controls: readonly Recipe[] = ["xs", "sm", "default", "lg"].map((size) => {
  const path = `button.labeled.sizes.${size}`
  return {
    selector: `.ui-button.ui-control-${size}:not(.ui-control-icon)`,
    declarations: {
      "--control-icon": `$${path}.iconSize`,
      "--ui-control-text": `$${path}.fontSize`,
      "--ui-control-gap": `$${path}.gap`,
    },
  }
})
