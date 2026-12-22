import {
  componentTransitions,
  contentGeometry,
  controlGeometry,
  controlTypography,
  disabledControlStates,
  fieldChrome,
  intentPaint,
} from "#system/recipes/shared"
import { renderRecipe, renderRuleTree } from "#system/recipes/define"
import { alertRecipe } from "#system/recipes/alert"
import { attachmentRecipe } from "#system/recipes/attachment"
import { avatarRecipe } from "#system/recipes/avatar"
import { badgeRecipe } from "#system/recipes/badge"
import { breadcrumbRecipe } from "#system/recipes/breadcrumb"
import { buttonRecipe } from "#system/recipes/button"
import { calendarRecipe } from "#system/recipes/calendar"
import { cardRecipe } from "#system/recipes/card"
import { chartRecipe } from "#system/recipes/chart"
import { codeBlockRecipe, codeBlockLineRecipe } from "#system/recipes/code-block"
import { collectionRecipe } from "#system/recipes/collection"
import { detailPageRecipe } from "#system/recipes/detail-page"
import { contentPrimitivesRecipe } from "#system/recipes/content-primitives"
import { controlGroupsRecipe } from "#system/recipes/control-groups"
import { messageRecipe, bubbleRecipe } from "#system/recipes/conversation"
import { accordionRecipe, collapsibleRecipe } from "#system/recipes/disclosure"
import { drawerRecipe } from "#system/recipes/drawer"
import { emptyRecipe } from "#system/recipes/empty"
import {
  skeletonRecipe,
  separatorRecipe,
  spinnerRecipe,
  progressRecipe,
  segmentMapRecipe,
} from "#system/recipes/feedback"
import { fieldCompositionRecipe } from "#system/recipes/field-composition"
import { formControlsRecipe } from "#system/recipes/form-controls"
import { inputGroupRecipe, inputGroupStateRecipe } from "#system/recipes/input-group"
import { inputOtpRecipe } from "#system/recipes/input-otp"
import { resizableRecipe, carouselRecipe } from "#system/recipes/interactive-layout"
import { itemRecipe } from "#system/recipes/item"
import { aspectRatioRecipe, scrollAreaRecipe } from "#system/recipes/layout"
import { menuItemRecipe } from "#system/recipes/menu-item"
import { menuCompositionRecipe } from "#system/recipes/menu-composition"
import { menuSurfaceRecipe } from "#system/recipes/menu-surface"
import {
  messageScrollerRecipe,
  messageScrollerButtonRecipe,
} from "#system/recipes/message-scroller"
import { navigationMenuRecipe } from "#system/recipes/navigation-menu"
import {
  tooltipRecipe,
  popoverRecipe,
  dialogRecipe,
  sheetRecipe,
  alertDialogRecipe,
  hoverCardRecipe,
} from "#system/recipes/overlay"
import { paginationRecipe } from "#system/recipes/pagination"
import { questionnaireRecipe } from "#system/recipes/questionnaire"
import { sidebarRecipe } from "#system/recipes/sidebar"
import { sidebarShellRecipe } from "#system/recipes/sidebar-shell"
import { sliderRecipe } from "#system/recipes/slider"
import { statusBadgeRecipe } from "#system/recipes/status-badge"
import { tableRecipe } from "#system/recipes/table"
import { tabsRecipe } from "#system/recipes/tabs"
import { toastRecipe } from "#system/recipes/toast"
import { traceRecipe } from "#system/recipes/trace"
import { treeRecipe } from "#system/recipes/tree"

export const recipes = [
  alertRecipe,
  attachmentRecipe,
  avatarRecipe,
  badgeRecipe,
  breadcrumbRecipe,
  buttonRecipe,
  calendarRecipe,
  cardRecipe,
  chartRecipe,
  codeBlockRecipe,
  codeBlockLineRecipe,
  collectionRecipe,
  detailPageRecipe,
  contentPrimitivesRecipe,
  controlGroupsRecipe,
  messageRecipe,
  bubbleRecipe,
  accordionRecipe,
  collapsibleRecipe,
  drawerRecipe,
  emptyRecipe,
  skeletonRecipe,
  separatorRecipe,
  spinnerRecipe,
  progressRecipe,
  segmentMapRecipe,
  fieldCompositionRecipe,
  formControlsRecipe,
  inputGroupRecipe,
  inputOtpRecipe,
  resizableRecipe,
  carouselRecipe,
  itemRecipe,
  aspectRatioRecipe,
  scrollAreaRecipe,
  menuItemRecipe,
  menuCompositionRecipe,
  menuSurfaceRecipe,
  messageScrollerRecipe,
  navigationMenuRecipe,
  tooltipRecipe,
  popoverRecipe,
  dialogRecipe,
  sheetRecipe,
  alertDialogRecipe,
  hoverCardRecipe,
  paginationRecipe,
  questionnaireRecipe,
  sidebarRecipe,
  sidebarShellRecipe,
  sliderRecipe,
  statusBadgeRecipe,
  tableRecipe,
  tabsRecipe,
  toastRecipe,
  traceRecipe,
  treeRecipe,
]

export const renderRecipeStyles = () =>
  `/* Generated from typed component recipes. Do not edit. */
${controlTypography.map(renderRuleTree).join("\n")}
@layer components {
${[...contentGeometry, ...controlGeometry, ...intentPaint, ...fieldChrome, ...componentTransitions].map(renderRuleTree).join("\n")}
${recipes.map((recipe) => renderRecipe(recipe)).join("\n")}
}
@layer states {
${disabledControlStates.map(renderRuleTree).join("\n")}
${recipes
  .map((recipe) => renderRecipe(recipe, "states"))
  .concat(renderRecipe(inputGroupStateRecipe), renderRecipe(messageScrollerButtonRecipe))
  .filter(Boolean)
  .join("\n")}
}
`
