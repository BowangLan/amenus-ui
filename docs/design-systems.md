# Design system profiles

The same component tree can run with the neutral base contract or with the Linear, ChatGPT, Notion, Luma, or Cult UI profiles.

## Stylesheet setup

Import all profiles together with `@amenus/ui/globals.css`, or import `@amenus/ui/core.css` with only the profile(s) you need. Because `core.css` uses `@import "tailwindcss" source(none);` and scans `@amenus/ui` via `@source "../";`, add `@source` for your own application files in your Tailwind entry stylesheet:

```css
/* All profiles */
@import "@amenus/ui/globals.css";
@source "./";
```

```css
/* Single profile + optional bundled Inter variable font */
@import "@amenus/ui/fonts/inter.css";
@import "@amenus/ui/core.css";
@import "@amenus/ui/profiles/notion.css";
@source "./";
```

Importing `@amenus/ui/core.css` alone loads the neutral fallback contract in [base.css](../packages/ui/src/styles/base.css), the Tailwind `@theme inline` aliases, and shared component recipes without shipping any built-in profile. The Inter variable font (`@amenus/ui/fonts/inter.css`) is opt-in so applications that supply their own font do not bundle `@fontsource-variable/inter`.

## Select a profile and color scheme

Set the profile on the document root so popups portaled to `body` inherit the same system:

```ts
document.documentElement.dataset.designSystem = "notion"
document.documentElement.classList.toggle("dark", true)
```

Set `document.documentElement.dataset.designSystem` to `"linear"`, `"chatgpt"`, `"notion"`, `"luma"`, or `"cult"`. When `linear.css` (or `globals.css`) is loaded, omitting `data-design-system` falls back to Linear; when only `core.css` is loaded, omitting it uses the neutral base contract. Profiles also match `[data-design-system="..."]` on any descendant container for subtree scoping—remember that portaled popups render under `body` unless mounted inside the scoped container.

The `html.dark` class controls `color-scheme` at the document root independently of the profile. If you nest a `.light` container inside a dark document under a `light-dark()` profile, also set `data-design-system="<name>"` on that container so its tokens re-evaluate in the light scheme. Applications can render both attributes on the server. Only the docs picker saves the profile in `localStorage["amenus.designSystem"]`. Switching profiles leaves focusable elements, form values, and React state mounted.

**Browser support:** Profiles rely on CSS `light-dark()` and relative color syntax (`rgb(from ...)`), which require Safari 17.5+, Chrome 123+, or Firefox 128+.

## Override tokens for your brand

Both [base.css](../packages/ui/src/styles/base.css) and every profile file define their palette tokens and `--ui-*` roles inside `@layer base`. Unlayered `:root` declarations in your application stylesheet therefore win over any active profile without `!important` or matching `[data-design-system]` specificity:

```css
:root {
  --primary: light-dark(#0f766e, #2dd4bf);
  --primary-foreground: light-dark(#ffffff, #042f2e);
  --ring: var(--primary);
  --ui-action-radius: 10px;
}
```

## Layout spacing

[shadcn Create](https://ui.shadcn.com/docs/changelog/2025-12-shadcn-create) varies spacing by style and component size. For example, the [Nova card](https://ui.shadcn.com/r/styles/base-nova/card.json) uses Tailwind steps 4 and 3 for default and small cards. The [Maia card](https://ui.shadcn.com/r/styles/base-maia/card.json) uses 6 and 4. Both reuse the chosen step for padding and gaps.

Amenus applies the same idea at runtime. Each profile declares the full scale so a nested profile can reset its parent's spacing. The values below are design choices anchored to Linear's 16px and ChatGPT's 20px dialog gutters. Notion and Cult UI follow the compact scale and Luma follows the large scale based on their existing row and control heights.

| Role                 | Use                                                     | Compact (neutral, Linear, Notion, Cult UI) | Large (ChatGPT, Luma) |
| -------------------- | ------------------------------------------------------- | ------------------------------------------ | --------------------- |
| `--ui-space-detail`  | Title to description                                    | 4px                                        | 6px                   |
| `--ui-space-tight`   | Status icon to text, small attachments                  | 6px                                        | 8px                   |
| `--ui-space-inline`  | Label to field, adjacent actions, compact row inset     | 8px                                        | 10px                  |
| `--ui-space-row`     | Compact row icon to label, popover padding              | 10px                                       | 12px                  |
| `--ui-space-group`   | Small card inset and gap, related content               | 12px                                       | 16px                  |
| `--ui-space-section` | Default card inset and gap, field groups, dialog gutter | 16px                                       | 20px                  |
| `--ui-space-display` | Centered card vertical padding, empty states            | 24px                                       | 28px                  |

Use these roles for composition. A form can use `className="grid gap-(--ui-space-section)"` and an action row can use `className="flex gap-(--ui-space-inline)"`. A card supplies its own inset to its header, content, footer and flush table through `--card-spacing`. A flush card keeps zero outer padding. Override `--ui-dialog-gutter` separately when a dialog needs a different inset and section gap.

Keep measured control, picker, sidebar and menu metrics on their dedicated roles. Changing layout spacing leaves Tailwind's global `--spacing`, icon sizes, control heights and touch minimums intact. To check a profile, switch between Linear and ChatGPT in the Card and Field previews and inspect the Savings goal block. Search for `--ui-space-section` on the system map to find consumers.

## Author a component

Choose the meaning, emphasis, and size independently. Omit `intent` when the surrounding surface should decide the default action. For example, ChatGPT uses a neutral solid button in a toolbar and an accent solid button for submission in a composer.

```tsx
<Button variant="solid">Continue</Button>
<Button variant="outline" intent="danger">Remove</Button>
<Badge variant="soft" intent="warning">Needs review</Badge>
<Input size="sm" aria-label="Email" />
<Button size="sm" iconOnly aria-label="Invite"><Plus /></Button>
```

| Decision     | Component API                                                                                                                                        | Effect                                                                                                                                                                                               |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Intent       | `Button.intent`, `Badge.intent`, `Alert.intent`, `Toggle.intent`, `ToggleGroup.intent`                                                               | `neutral`, `accent`, `success`, `warning`, or `danger` selects the color family for ink, fill, and interaction states. A nested action resolves its own intent.                                      |
| Emphasis     | `Button.variant`, `Badge.variant`                                                                                                                    | `solid`, `soft`, `outline`, `ghost`, and `link` determine which parts of that family are visible. The older `default`, `secondary`, and `destructive` spellings map to solid, soft, and soft danger. |
| Density      | `Button.size`, `Toggle.size`, `ToggleGroup.size`, `Input.size`, `InputGroup.size`, `SelectTrigger.size`, `NativeSelect.size`, `ComboboxTrigger.size` | `xs`, `sm`, `default`, and `lg` line up within a row. A numeric `Input.size` retains the native HTML meaning.                                                                                        |
| Corners      | `Button.radiusRole`                                                                                                                                  | Use `action` or `picker` to override the profile’s choice for a particular button. The button preview shows both with the same outline emphasis.                                                     |
| Icon action  | `Button.iconOnly`, `Toggle.iconOnly`, `ToggleGroup.iconOnly`                                                                                         | The hit area is square. Provide an accessible label. The older `Button.size="icon-sm"` and related spellings still work.                                                                             |
| Conversation | `Bubble.variant`, `InputGroup.variant`                                                                                                               | `incoming` allows a full-width reply or a contained bubble. `outgoing` defaults to end alignment. `composer` coordinates field text, padding, submit action, and focus.                              |

## Align controls in a toolbar or navbar

Apply `toolbarVariants` to the row. Its `size` sets one height for buttons, icon actions, fields, pickers, toggles, and tabs, including controls inside layout wrappers. Use `ui-toolbar-item` for a link that shares button padding, label size, and icon spacing. Menubar triggers, top-level NavigationMenu links, and toolbar utilities use `--ui-navigation-radius`. Popup links expand to fit their descriptions. Labels, badges, and separators keep their natural size.

```tsx
import { Settings } from "lucide-react"
import { Button } from "@amenus/ui/components/button"
import { InputGroup, InputGroupInput } from "@amenus/ui/components/input-group"
import { toolbarVariants } from "@amenus/ui/lib/foundation"

export function AppNav() {
  return (
    <nav className={toolbarVariants({ size: "sm", className: "flex-wrap gap-2" })}>
      <a className="ui-toolbar-item inline-flex items-center" href="/">
        Home
      </a>
      <InputGroup className="w-44">
        <InputGroupInput type="search" aria-label="Search" />
      </InputGroup>
      <Button iconOnly aria-label="Settings">
        <Settings />
      </Button>
    </nav>
  )
}
```

The row resolves `--toolbar-control-height` from the profile's existing control scale. Omitting `size` uses `--ui-control` (28px in Linear and Notion, 36px in ChatGPT and Cult UI, 38px in Luma). The compact example uses `--ui-control-sm` (24px in Linear and Notion, 32px in ChatGPT and Cult UI, 30px in Luma). The separate `--ui-toolbar-height` describes the whole bar including space around the controls. The recipe leaves the element and its accessibility semantics to the caller.

## Match the control to its context

The height scale aligns controls on the same row. Other properties follow the control's purpose. The `input` preview pairs fields with actions, grouped inputs, native selects and custom pickers at all four sizes.

| Size prop | Height role       | Linear | ChatGPT | Notion | Luma | Cult UI |
| --------- | ----------------- | ------ | ------- | ------ | ---- | ------- |
| `xs`      | `--ui-control-xs` | 20px   | 24px    | 20px   | 24px | 28px    |
| `sm`      | `--ui-control-sm` | 24px   | 32px    | 24px   | 30px | 32px    |
| `default` | `--ui-control`    | 28px   | 36px    | 28px   | 38px | 36px    |
| `lg`      | `--ui-control-lg` | 32px   | 40px    | 32px   | 44px | 48px    |

Omitting `size` and passing `size="default"` use the same `controlSizes.default` class. Single-line controls share the following spacing roles. Their corner radius follows their purpose.

| Role                  | CSS property                             | Linear | ChatGPT | Notion | Luma | Cult UI |
| --------------------- | ---------------------------------------- | ------ | ------- | ------ | ---- | ------- |
| `--ui-control-gutter` | `padding-inline`                         | 10px   | 12px    | 8px    | 14px | 16px    |
| `--ui-control-gap`    | `gap` between icon and label             | 6px    | 6px     | 6px    | 8px  | 6px     |
| `--ui-control-text`   | `font-size` for action and picker labels | 12px   | 14px    | 14px   | 16px | 14px    |

- `fieldVariants.surface` assigns the outline to the entry, picker, or containing group. An inline group uses `--ui-field-gutter` at its outside edges and `--ui-field-gap` between the add-on and editable text. The group supplies these values to its nested input. Editable text keeps its own type scale and mobile sizing.
- `SelectTrigger` and a standalone `ComboboxTrigger` with a label use `pickerTriggerVariants`. The default caret sits in the row like a trailing icon. A combobox with an inline search field already has an `InputGroup` frame. `NativeSelect` reserves the same space in `padding-inline-end` by adding the caret width and `--ui-picker-gap` to `--ui-picker-gutter`. Both icons sit the same distance from the outer edge.
- Icon-only actions center their icon in a square. ChatGPT composer buttons keep their pill treatment. Calendar month controls and pagination links with hidden labels use the same square dimensions.
- `ButtonGroup` and `ToggleGroup` with `spacing={0}` share `joinedControlEdges`. The group keeps each control’s padding and flattens the corners where controls touch. The preceding control owns the divider unless a separator is present. Vertical groups cap the corner radius at half the row height to protect the label.
- `--ui-menu-icon` sizes a leading graphic. `--ui-menu-indicator` sizes the selected mark and reserves its column. ChatGPT derives both from `--ui-item-icon` (16px), shared with row labels, sidebar glyphs, and icons beside button text. The sidebar keeps a 20px `--ui-sidebar-icon-slot` so expanding a project preserves text alignment. `--ui-menu-row` is a minimum so longer menu text can wrap.
- The ChatGPT profile pairs `--ui-avatar-sm`, `--ui-avatar` and `--ui-avatar-lg` (20px, 24px and 32px) with `--ui-avatar-text-sm`, `--ui-avatar-text` and `--ui-avatar-text-lg` (10px, 11px and 14px). This leaves room for two initials and the online indicator.
- `--ui-sidebar-hover` and `--sidebar-accent` distinguish hovered and selected navigation entries. Linear maps these to `sidebarLinkBg` and `sidebarLinkBgActive` from its sidebar theme.

## Choose corners by purpose

| Profile setting      | Used for                                                       | Linear | ChatGPT | Notion | Luma   | Cult UI |
| -------------------- | -------------------------------------------------------------- | ------ | ------- | ------ | ------ | ------- |
| `--ui-action-radius` | Buttons that perform a command                                 | 9999px | 8px     | 6px    | 9999px | 9999px  |
| `--ui-picker-radius` | Default Select, NativeSelect, and standalone Combobox triggers | 8px    | 8px     | 6px    | 8px    | 10px    |
| `--ui-field-radius`  | Text inputs, search bars, and input groups                     | 8px    | 8px     | 6px    | 8px    | 10px    |

`--ui-control-radius` supplies the base radius for pickers. ChatGPT also uses it for actions and fields. Linear’s `--ui-field-radius` follows `--ui-picker-radius`. In all profiles, standalone inputs and input groups match the adjacent selects at each size. Linear uses 6px for `sm` and 8px otherwise. ChatGPT uses 4px for `xs` and 8px otherwise. Notion uses 4px for `xs`, 8px for `lg`, and 6px otherwise. Luma pills actions, toggles, tabs, and triggers to `9999px` while keeping 8px corners on fields and pickers. A combobox with search in its popup uses the picker radius on the trigger and the field radius on the focused input. The popup panel uses `--ui-popup-radius` and option highlights use `--ui-menu-radius`.

Set these aliases on the profile root to choose a family for each use. The default is `var(--ui-picker-radius)`. Notion sets `--ui-tab-radius` to `9999px` for the database view pill.

- `--ui-popup-trigger-radius` controls dropdown and popover triggers, including triggers rendered with a Button.
- `--ui-toggle-radius` controls toggles and buttons with `aria-pressed`. `--ui-tab-radius` controls standard tabs.
- `--ui-navigation-radius` controls navigation, pagination, calendar month arrows, and non-solid toolbar actions.
- `--ui-button-group-radius` controls the outside corners of joined buttons and labels.

For a single exception, use `<Button radiusRole="action">` or `<Button radiusRole="picker">`. Either choice follows the active profile as it changes. It leaves height, padding, and emphasis intact.

## Settings cards and pickers

The Linear profile maps `SelectTrigger.size="lg"` to the settings picker with `id="general.displayNames-control"` in _GeoSpatios › Documents.mhtml_. Its `border-radius` is 8px, `height` is 30px and `margin-block` is 1px on each side, consuming the full 32px of `--ui-control-lg`. The native picker places those margins on its wrapper. Within a toolbar, `--toolbar-control-height` sets the visible height directly.

The card and picker both use Linear’s `shadowLow` through `--shadow-low`. The card draws an inset outline. The picker clips its fill to the padding box and draws a translucent stroke on `::after` above the shared shadow. The outer stroke uses `--raised-control-border` at rest and `--raised-control-border-hover` on hover or press. Its width follows `--thin-pixel` at each display density.

The archive preserves the layout and caret fill. Its matching theme generator supplies the missing runtime values for the settings card’s elevated palette, including `color.controlSecondary` and `color.controlSecondaryHover`. The saved page uses dark mode. Light mode uses the same theme calculations with Linear’s light palette.

## Action menus

`overlayVariants({ surface: "menu" })` applies `ui-action-menu` to dropdowns, context menus and menubar popups. `actionMenuItemVariants({ indicator: "start" })` reserves the leading column for a choice and `indicator: "end"` reserves the trailing column. The picker surface `overlayVariants({ surface: "list" })` and inline command results retain their own option geometry.

The saved Linear page has no open dropdown. Its stylesheet and matching app build define the following layout for a single-line action.

- ActionMenu's `ITEM_HEIGHT` sets `--ui-menu-row` to 32px. The row accepts pointer input across its full width. Its highlight uses `--ui-menu-highlight-inset` of 6px and `--ui-menu-radius` of 8px. Both keyboard focus and pointer highlighting use `menuTheme().color.bgFocus`.
- `ITEM_PADDING_LEFT` sets `--ui-menu-item-gutter` to 14px. `ICON_COLUMN_WIDTH` sets `--ui-menu-icon` to 16px and `LABEL_GAP` sets `--ui-menu-item-gap` to 8px. The label starts 38px from the panel's inner edge when the item has an icon.
- `GROUP_HEADER_HEIGHT` is 30px. A group heading provides its own top spacing. A menu beginning with an action uses `LIST_PADDING` of 6px above it. `DIVIDER_HEIGHT` reserves 12px around the rule. The stroke uses `--thin-pixel` with `--menu-divider`, independently of the outer `--menu-border`.
- The root uses `menuTheme().shadowMedium` and the submenu uses `menuTheme().shadowHigh`. The opening transition approximates Linear's spring in CSS and respects reduced motion.

## List rows and content edges

`SidebarMenuButton` uses `--ui-sidebar-row` for its default hit area. `SidebarMenu` applies `--ui-sidebar-gap` between items. ChatGPT project and chat rows use `--height-token-row` (36px) and sit 37px apart from top to top. Only its browser shortcuts use the reduced `--nav-item-height` (35px). Linear links use `DI.itemHeight` (28px on desktop) and sit 29px apart. Notion page links are 30px tall and sit 31px apart. Luma sidebar rows are 32px tall. Those four profiles use a 1px gap. Cult UI uses 28px rows with a 2px gap.

`Item` uses `--ui-row-hover` when rendered as a link or button. Use `<Item interactive>` for a row with its own controls, such as a checkbox. This prop adds visual feedback only. The controls retain their keyboard behavior. `TableRow` shares the highlight and keeps `--selected` for selection. Linear maps the highlight to `--background-hover` with `--ui-row-hover-duration: 0ms`. ChatGPT uses `--accent` and a 100ms transition.

Use `ui-content-frame` for a panel and `ui-content-divider` for a header's bottom edge. Both use `--ui-content-border` and `--ui-content-border-width`. Linear's inset `SidebarInset` uses the same edge, plus `--ui-sidebar-shadow`. The profile pairs a higher contrast color with a half-pixel stroke at 2× resolution and above. ChatGPT and Notion keep the header divider and set `--ui-sidebar-border` to `0px` on the inset.

## Notion database controls

The reference is `Links 2 _ Default view _ Notion.mhtml`, saved with `body.notion-dark-theme`. Its stylesheet defines both `:root` and `.notion-dark-theme`. The [Notion profile](../packages/ui/src/styles/profiles/notion.css) maps `--c-bacPri` to `--background`, `--c-bacSec` to `--sidebar`, and `--c-texPri` to `--foreground`.

- The New action uses `--c-bluBacAccPri` for `--primary` and `--c-bluTexInvPri` for `--primary-foreground`. Its 28px height, 8px horizontal padding and 6px outer corners define the default action. The other heights come from sidebar mini actions, page actions and search. Applying this scale to fields and pickers is an adaptation.
- The saved filter button and view tab use `--ca-bacIntTra` for the base tint. The profile maps it to `--accent`. On the unselected tab, `:hover` uses that tint with muted text. The selected tab keeps the same tint at rest with `--foreground` text. Its `:hover` uses `--control-hover` at 1.5 times the base alpha. On either tab, `:active` uses `--control-active` at twice the base alpha until release.
- In the Table preview, `--ui-section-height` follows the 36px header and `--ui-row-height` follows the 37px rows, including the 1px rule. The header and cell rules use `--border-secondary-translucent` from `--ca-borSecTra` so a row highlight shows through.
- Use `<Badge variant="soft" intent="accent">` for the blue tag and `intent="success"` for green. The 20px tags pair the archive’s `--c-bluTexPri` and `--ca-bluBacTerTra` or their green equivalents. The shared profile extrapolates other controls, including menus, dialogs and the composer.

### Notion border colors

The Notion profile uses the archive’s opaque palette for field edges and dividers. The capture has no text input, so the field mappings are design choices. The database and checkbox mappings come from the saved elements.

| Use                                                | Profile property                                     | Archive property | Light       | Dark        |
| -------------------------------------------------- | ---------------------------------------------------- | ---------------- | ----------- | ----------- |
| Inputs, pickers, popup search and neutral outlines | `--input`                                            | `--c-borPri`     | `#e6e5e3`   | `#383836`   |
| Field hover                                        | `--ui-field-hover` → `--border-strong`               | `--c-borStr`     | `#d4d3cf`   | `#5f5e59`   |
| Dividers and sidebar edge                          | `--border`                                           | `--c-borSec`     | `#f0efed`   | `#2c2c2b`   |
| Database grid                                      | `--border-secondary-translucent`                     | `--ca-borSecTra` | `#2a1c0012` | `#fffff315` |
| Unchecked checkbox and radio outlines              | `--ui-choice-border` → `--border-strong-translucent` | `--ca-borStrTra` | `#1b150030` | `#fffceb4e` |

The radio and questionnaire indicators follow the checkbox. For colored outlines, `--intent-border` selects the matching hue’s primary border. For example, `intent="warning"` uses `--border-yellow` from `--c-yelBorPri`. The popup shadow follows `--c-shaOutLg`, including its translucent light edge and opaque dark edge.

## Luma event surfaces

The reference is the published [discover page](https://luma.com/discover) and the [Dune: Part Three event page](https://luma.com/fireworks-imk2), read from their live computed styles and the shipped `theme-root` stylesheet. Luma inverts ink and surface between schemes: `--background` is `#fff` in light and `#151515` in dark, and the primary action follows the same inversion (`--gray-90` on white in light, white on black in dark).

- The control scale stacks the published `--input-height` steps with their 1px edge: 30px, 38px, and 44px for `sm`, `default`, and `lg`, with 10px, 14px, and 18px horizontal insets and 14px, 16px, and 18px labels. The 24px `xs` step is an extrapolation.
- Actions pill to half the row, matching the observed `Sign In`, `View All`, and `Subscribe` buttons, while fields, popups, and panels keep `--border-radius` (8px), `--card-border-radius` (12px), and `--modal-border-radius` (16px).
- Soft actions keep the 64% ink text of `--light-button-*`, and the shared hover uses `--hover-bg-color`. The menu surface stays translucent (`#fffd` in light, 80% `--gray-100` in dark) above a blur.
- Cranberry (`--brand-color`) tints the accent tag and the first chart series; event themes may tint it further, which the profile does not reproduce. Controls, menus, and dialogs absent from the capture are approximations.

## Cult UI controls and surfaces

The [Cult UI homepage](https://www.cult-ui.com/) and [component docs](https://www.cult-ui.com/docs/components/dynamic-island) supply the light and dark palettes, chart colors and three levels of soft shadows. The docs load Geist and Geist Mono. To include both in an application, import `@amenus/ui/fonts/geist.css` alongside `@amenus/ui/profiles/cult.css` and the core stylesheet. The registry ships the profile with `amenus-core`. Registry consumers can supply Geist and Geist Mono themselves.

- The size scale follows the 28px preview tabs, 32px header links, 36px rail action and 48px homepage action. Actions use pill corners and scale to 99% on press when motion is enabled. The large size uses the symmetric 24px inset of the secondary homepage action.
- Consecutive component links in the docs sidebar measure 28px high and start 30px apart. The introductory links use a taller 32px row. Amenus uses the component links for its catalog.
- The docs rail card supplies the 16px radius, 16px inset and 12px gap. Fields and pickers use the site's 10px base radius. Their sizes, menu and dialog geometry, and status colors are estimates for shared controls absent from the reference.

## Where decisions live

1. **Neutral base & core entry.** [base.css](../packages/ui/src/styles/base.css) defines the neutral fallback palette and every shared `--ui-*` role inside `@layer base`. [core.css](../packages/ui/src/styles/core.css) loads Tailwind (`source(none)` + `@source "../"`), `@theme inline` utility aliases, base element rules, `base.css`, and `recipes.css`. [globals.css](../packages/ui/src/styles/globals.css) imports `core.css` plus all built-in profiles.
2. **Profiles.** Each profile lives in a single self-contained file—[Linear](../packages/ui/src/styles/profiles/linear.css), [ChatGPT](../packages/ui/src/styles/profiles/chatgpt.css), [Notion](../packages/ui/src/styles/profiles/notion.css), [Luma](../packages/ui/src/styles/profiles/luma.css), and [Cult UI](../packages/ui/src/styles/profiles/cult.css)—with its palette and `--ui-*` roles in `@layer base` and targeted component refinements in `@layer components`. For example, `--ui-control` aligns controls, `--ui-control-gutter` sets label breathing room, and `--ui-action` selects the default solid fill. A menu can share the control rhythm through `--ui-menu-row` while its panel has its own elevation. The ChatGPT composer derives `--ui-composer-radius` from half the control height plus the outer gutter.
3. **Shared recipes.** [Foundation variants](../packages/ui/src/lib/foundation.ts) translate props into classes with Class Variance Authority. [Component CSS](../packages/ui/src/styles/recipes.css) resolves them against the active profile (or the neutral base). For example, `overlayVariants({ surface: "list" })` shares menu elevation and motion while leaving padding to the scrolling list. A profile can style a part such as `[data-slot="switch-thumb"]` and states such as `[data-checked]`, `:focus-visible`, or `[aria-expanded="true"]` directly.
4. **Components.** React and Base UI own structure, behavior, and accessibility. Use a shared role for a decision that travels across components. Keep a local detail such as the switch thumb's travel calculation in its recipe. Put profile rules in `@layer components` so caller utilities can override them.

## Explore the system map

Open **System map** in the catalog or go directly to `/system-map/button`. Select a component and a recipe, then follow a profile property to its tokens. For example, `.ui-solid` uses `--ui-action`, which points to `--primary` in Linear, Notion, Luma, and Cult UI and `--solid` in ChatGPT. Search for an exact CSS property to see other components that reference it. Select a related component to follow the same property into its implementation.

The docs build indexes `base.css`, `core.css`, `recipes.css`, each profile in `styles/profiles/`, component imports, foundation helpers, Base UI `state.slot` hooks, and Tailwind theme aliases. **Direct tokens** marks references that skip profile roles. Some roles end in a literal value. Structural primitives may have no styling references. The inspector shows declared profile values and the browser’s computed custom properties for the active profile. The map includes optional variants and nested states, so use **Preview** to check which declarations win for a specific element. When adding new helper patterns, update `apps/web/index-system-map.ts` and the map tests.

## Review downstream impact

Use **Impact** on the homepage to start with a change in layers 1–3 and see where it can surface in layer 4 and in compositions. From **System map**, follow the impact links under **Source references**. For example, open [ChatGPT checkbox sizing](http://localhost:3000/impact/--ui-check?profile=chatgpt&scheme=light) and compare the checkboxes in Launch checklist with the choices in Workspace setup. Switch to **Components** for standalone examples and other previews that compose the affected primitives. Open a title to inspect its source or use the component iteration controls.

Search for a property, recipe hook, foundation export or component ID. Selecting an item opens its own detail route and preserves your sidebar search and position. The URL records the item, profile, scheme and selected view. **Neutral base** exercises the fallback contract with no matching profile.

The fixed header shows **Derived from** and **Derived values**. Open **Values** to see the source declaration and follow chains in either direction. For example, in [Linear’s control radius](http://localhost:3000/impact/--ui-control-radius?profile=linear&scheme=light&view=values), follow `--radius` upstream or `--ui-picker-radius` downstream. Paths show one route to each match. A path ending in `preview` identifies a dependency of the example alone.

### Try a value

Use the header to preview a color, change a length or duration and its unit, adjust font weight, choose a cursor, or try a preset or CSS expression for a font, line height, filter, margin or shadow. The current valid override applies throughout Impact, including open menus. Switch views to compare the same edit in different examples. **Reset** restores the original styling. Changing items, profiles or schemes also clears the edit. Overrides stay out of source files, storage and shared URLs.

Inline theme aliases compile into their source property, so the editor identifies and changes that property for the preview. For a scoped role with several declarations the editor starts with one example and applies the override across scopes. The Values view lists the original declarations. A value absent in this profile can be inspected by switching profiles.

### Compare a change

From the workspace root, use the same item and options before and after editing. Replace the capture names on subsequent runs to preserve prior results.

```sh
pnpm impact list sidebar
pnpm impact --ui-sidebar-gap --profile chatgpt
pnpm impact --ui-sidebar-gap --profile chatgpt --capture rows-before
# Edit the profile, then run
pnpm impact --ui-sidebar-gap --profile chatgpt --capture rows-after --compare rows-before
```

Open the printed `index.html` under `apps/web/dist-impact/rows-after/`. Review changes side by side. Turn on **Difference overlay** and **Actual pixels** to spot fine strokes or one-pixel shifts. Unchanged pixels appear black. The report compares PNG bytes and lists added or removed matches. A changed image is a prompt for review. Compare with the same browser and fonts. The command builds production CSS and uses Playwright offline with a fixed date and reduced motion. Set `CHROME_PATH` to override the local browser. No running server is required.

- Omit `--profile` to review the neutral base and all five profiles. Both schemes run by default. Use `--scheme light` or `--scheme dark` for a focused pass. Try `--width 375` for wrapping and `--scale 2` for density-dependent borders.
- Try `pnpm impact .ui-solid`, `pnpm impact controlSizes` or `pnpm -s impact --primary --json`. Use `pnpm impact all` for global changes and when removing or renaming an item. Capture names are local and ignored by Git.
- Source matching is conservative. Selector combinations, cascade precedence and dynamic variants may produce extra matches or hide effects. New helper or selector patterns may need index support. For uncertain coverage, compare **All previews**. Check the gallery and the individual stages at real sizes, including narrow cards, long labels and adjacent controls.
- Resting captures miss interactions. Exercise keyboard focus, hover, press, selected and disabled states, open popups and validate forms as relevant. Check icon and baseline alignment, shared edges, touch targets, clipping, contrast and shadows. Compare reference measurements and run `pnpm test:systems` alongside the visual review.

## Add a profile

Import `@amenus/ui/core.css` (or `@amenus/ui/globals.css`), then load your profile stylesheet after it. [base.css](../packages/ui/src/styles/base.css) provides neutral defaults on `:root` for every token and `--ui-*` role, so a custom profile only needs to declare the values it changes. Keep tokens and roles in `@layer base` (so unlayered `:root` consumer overrides still win) and component refinements in `@layer components` (so utility classes still win):

```css
@layer base {
  [data-design-system="studio"] {
    --ui-control: 42px;
    --ui-control-radius: 4px;
    --ui-action-radius: 21px;
    --ui-field-radius: 3px;
    --ui-picker-radius: 7px;
    --ui-toggle-radius: var(--ui-action-radius);
    --ui-popup-trigger-radius: var(--ui-action-radius);
  }
}

@layer components {
  [data-design-system="studio"] .ui-button.ui-outline:hover {
    text-decoration: underline;
  }
}
```

Set `document.documentElement.dataset.designSystem = "studio"` (or apply `data-design-system="studio"` to a subtree). For a full profile, define the palette, size scale, typography, action states, navigation, and overlays together. To offer it in this repo's picker, add `systems.studio` in [the docs profile list](../apps/web/src/components/showcase/design-systems.ts). Component code never needs a profile-name check.

## Verify a match

Start with the reference element that serves the same purpose. Trace its size to the winning CSS declaration, including overrides on its ancestors. For a list, measure `getBoundingClientRect().height` and consecutive `getBoundingClientRect().top` values within one group before adjusting icons or text. Record those measurements independently of the profile in [the design system tests](../apps/web/tests/design-systems.mjs). Check the last row against the first to catch accumulated spacing errors.

When introducing a role, compare both the standalone component and a nested use. Include the smallest size, the regular size, and the state that changes the layout. Capture the source property, the surrounding role and the measured result. Keep reference measurements separate from decisions made for missing sizes.

Run `pnpm test:systems` with Chrome installed or `CHROME_PATH` set to a Chromium executable. It also runs during `pnpm check`. The [catalog checks](../apps/web/tests/catalog-geometry.mjs) discover previews from the built home page and check shared control geometry and page overflow at 375px and 1280px across all built-in profiles. Add a specific assertion for each new role, especially portaled content and deliberate exceptions such as the questionnaire's 44px mobile touch targets. The interaction tests also exercise both color modes, 1× and 2× content edges, focus, persistence and an additional CSS-only profile.

For a direct comparison, supply any of the original archives. The test opens the files locally with page scripts disabled and HTTP requests blocked. It compares `getBoundingClientRect().height` and relative `getBoundingClientRect().top` across five ChatGPT project and chat entries, a Linear section heading followed by three issues, five Notion sidebar links, and the Notion table header followed by three database rows.

```sh
NOTION_MHTML="/path/to/Links 2 _ Default view _ Notion.mhtml" \
CHATGPT_MHTML="/path/to/Evaluate Personal Website.mhtml" \
LINEAR_MHTML="/path/to/Issues › Assigned.mhtml" \
pnpm test:systems
```

The ChatGPT reference used `html[data-appearance-preset="codex"][data-theme="dark"]`. Its CSS sets `--thread-content-max-width` to `48rem`. The narrower rendered width in the saved layout depends on available space. The profiles use archived styles and computed measurements where available. Missing runtime values, unseen states, and components absent from a capture require extrapolation. The tests check selected properties, not whole-page screenshot equality.
