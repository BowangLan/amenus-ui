import { alertRecipe } from "#system/recipes/alert"
import { avatarRecipe } from "#system/recipes/avatar"
import { emptyRecipe } from "#system/recipes/empty"
import { renderRecipe } from "#system/recipes/define"
import {
  progressRecipe,
  separatorRecipe,
  skeletonRecipe,
  spinnerRecipe,
} from "#system/recipes/feedback"
import { aspectRatioRecipe, scrollAreaRecipe } from "#system/recipes/layout"
import { menuItemRecipe } from "#system/recipes/menu-item"
import { statusBadgeRecipe } from "#system/recipes/status-badge"

import { badgeRecipe } from "#system/recipes/badge"
import { buttonRecipe } from "#system/recipes/button"

import { tableRecipe } from "#system/recipes/table"

import { menuSurfaceRecipe } from "#system/recipes/menu-surface"
import { formControlsRecipe } from "#system/recipes/form-controls"

import { sliderRecipe } from "#system/recipes/slider"

export const recipes = [
  statusBadgeRecipe,
  tableRecipe,
  badgeRecipe,
  buttonRecipe,
  alertRecipe,
  avatarRecipe,
  emptyRecipe,
  menuItemRecipe,
  menuSurfaceRecipe,
  formControlsRecipe,
  sliderRecipe,
  aspectRatioRecipe,
  scrollAreaRecipe,
  progressRecipe,
  separatorRecipe,
  skeletonRecipe,
  spinnerRecipe,
]

export const renderRecipeStyles = () =>
  `/* Generated from typed component recipes. Do not edit. */\n@layer components {\n${recipes.map((recipe) => renderRecipe(recipe)).join("\n")}\n}\n@layer states {\n${recipes
    .map((recipe) => renderRecipe(recipe, "states"))
    .filter(Boolean)
    .join("\n")}\n}\n`
