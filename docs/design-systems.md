# Design system profiles

The same component tree can run with either profile. Import `@amenus/ui/globals.css` once in the application's Tailwind entry point. Set the profile on the document so popups portaled to `body` inherit the same system.

```ts
document.documentElement.dataset.designSystem = "chatgpt"
document.documentElement.classList.toggle("dark", true)
```

Set `document.documentElement.dataset.designSystem` to `"linear"` or remove the attribute for Linear. The `html.dark` class controls the color scheme independently. Applications can render both attributes on the server. Only the docs picker saves the profile in `localStorage["amenus.designSystem"]`. Switching profiles leaves focusable elements, form values, and React state mounted.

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

The row resolves `--toolbar-control-height` from the profile's existing control scale. Omitting `size` uses `--ui-control` (28px in Linear and 36px in ChatGPT). The compact example uses `--ui-control-sm` (24px and 32px). The separate `--ui-toolbar-height` describes the whole bar including space around the controls. The recipe leaves the element and its accessibility semantics to the caller.

## Match the control to its context

The height scale aligns controls on the same row. Other properties follow the control's purpose. The `input` preview pairs fields with actions, grouped inputs, native selects and custom pickers at all four sizes.

| Size prop | Height role       | Linear | ChatGPT |
| --------- | ----------------- | ------ | ------- |
| `xs`      | `--ui-control-xs` | 20px   | 24px    |
| `sm`      | `--ui-control-sm` | 24px   | 32px    |
| `default` | `--ui-control`    | 28px   | 36px    |
| `lg`      | `--ui-control-lg` | 32px   | 40px    |

Omitting `size` and passing `size="default"` use the same `controlSizes.default` class. Single-line controls share the following spacing roles. Their corner radius follows their purpose.

| Role                  | CSS property                             | Linear | ChatGPT |
| --------------------- | ---------------------------------------- | ------ | ------- |
| `--ui-control-gutter` | `padding-inline`                         | 10px   | 12px    |
| `--ui-control-gap`    | `gap` between icon and label             | 6px    | 6px     |
| `--ui-control-text`   | `font-size` for action and picker labels | 12px   | 14px    |

- `fieldVariants.surface` assigns the outline to the entry, picker, or containing group. An inline group uses `--ui-field-gutter` at its outside edges and `--ui-field-gap` between the add-on and editable text. The group supplies these values to its nested input. Editable text keeps its own type scale and mobile sizing.
- `SelectTrigger` and a standalone `ComboboxTrigger` with a label use `pickerTriggerVariants`. The default caret sits in the row like a trailing icon. A combobox with an inline search field already has an `InputGroup` frame. `NativeSelect` reserves the same space in `padding-inline-end` by adding the caret width and `--ui-picker-gap` to `--ui-picker-gutter`. Both icons sit the same distance from the outer edge.
- Icon-only actions center their icon in a square. ChatGPT composer buttons keep their pill treatment. Calendar month controls and pagination links with hidden labels use the same square dimensions.
- `ButtonGroup` and `ToggleGroup` with `spacing={0}` share `joinedControlEdges`. The group keeps each control’s padding and flattens the corners where controls touch. The preceding control owns the divider unless a separator is present. Vertical groups cap the corner radius at half the row height to protect the label.
- `--ui-menu-icon` sizes a leading graphic. `--ui-menu-indicator` sizes the selected mark and reserves its column. ChatGPT uses 20px and 18px respectively. `--ui-menu-row` is a minimum so longer menu text can wrap.
- `--ui-sidebar-hover` and `--sidebar-accent` distinguish hovered and selected navigation entries. Linear maps these to `sidebarLinkBg` and `sidebarLinkBgActive` from its sidebar theme.

## Choose corners by purpose

| Profile setting      | Used for                                                       | Linear | ChatGPT |
| -------------------- | -------------------------------------------------------------- | ------ | ------- |
| `--ui-action-radius` | Buttons that perform a command                                 | 9999px | 8px     |
| `--ui-picker-radius` | Default Select, NativeSelect, and standalone Combobox triggers | 8px    | 8px     |
| `--ui-field-radius`  | Text inputs, search bars, and input groups                     | 8px    | 8px     |

`--ui-control-radius` supplies the base radius for pickers. ChatGPT also uses it for actions and fields. Linear’s `--ui-field-radius` follows `--ui-picker-radius`. In both profiles, standalone inputs and input groups match the adjacent selects at each size. Linear uses 6px for `sm` and 8px otherwise. ChatGPT uses 4px for `xs` and 8px otherwise. A combobox with search in its popup uses the picker radius on the trigger and the field radius on the focused input. The popup panel uses `--ui-popup-radius` and option highlights use `--ui-menu-radius`.

Set these aliases on the profile root to choose a family for each use. Both built-in profiles default them to `var(--ui-picker-radius)`.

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

`SidebarMenuButton` uses `--ui-sidebar-row` for its default hit area. `SidebarMenu` applies `--ui-sidebar-gap` between items. ChatGPT project and chat rows use `--height-token-row` (36px) and sit 37px apart from top to top. Only its browser shortcuts use the reduced `--nav-item-height` (35px). Linear links use `DI.itemHeight` (28px on desktop) and sit 29px apart. Both profiles therefore use a 1px gap.

`Item` uses `--ui-row-hover` when rendered as a link or button. Use `<Item interactive>` for a row with its own controls, such as a checkbox. This prop adds visual feedback only. The controls retain their keyboard behavior. `TableRow` shares the highlight and keeps `--selected` for selection. Linear maps the highlight to `--background-hover` with `--ui-row-hover-duration: 0ms`. ChatGPT uses `--accent` and a 100ms transition.

Use `ui-content-frame` for a panel and `ui-content-divider` for a header's bottom edge. Both use `--ui-content-border` and `--ui-content-border-width`. Linear's inset `SidebarInset` uses the same edge, plus `--ui-sidebar-shadow`. The profile pairs a higher contrast color with a half-pixel stroke at 2× resolution and above. ChatGPT keeps the header divider and sets `--ui-sidebar-border` to `0px` on the inset.

## Where decisions live

1. **Palette.** [Token files](../packages/ui/src/styles/tokens) define values such as `--primary`, `--popover`, and `--foreground` for both color schemes.
2. **Profile.** [Linear](../packages/ui/src/styles/systems/linear.css) and [ChatGPT](../packages/ui/src/styles/systems/chatgpt.css) assign roles and supply component rules. For example, `--ui-control` aligns controls, `--ui-control-gutter` sets label breathing room, and `--ui-action` selects the default solid fill. A menu can share the control rhythm through `--ui-menu-row` while its panel has its own elevation. The ChatGPT composer derives `--ui-composer-radius` from half the control height plus the outer gutter.
3. **Shared recipes.** [Foundation variants](../packages/ui/src/lib/foundation.ts) translate props into classes with Class Variance Authority. [Component CSS](../packages/ui/src/styles/recipes.css) resolves them against the profile. For example, `overlayVariants({ surface: "list" })` shares menu elevation and motion while leaving padding to the scrolling list. A profile can style a part such as `[data-slot="switch-thumb"]` and states such as `[data-checked]`, `:focus-visible`, or `[aria-expanded="true"]` directly.
4. **Components.** React and Base UI own structure, behavior, and accessibility. Use a shared role for a decision that travels across components. Keep a local detail such as the switch thumb's travel calculation in its recipe. Put profile rules in `@layer components` so caller utilities can override them.

## Explore the system map

Open **System map** in the catalog or go directly to `/system-map/button`. Select a component and a recipe, then follow a profile property to its tokens. For example, `.ui-solid` uses `--ui-action`, which points to `--primary` in Linear and `--solid` in ChatGPT. Search for an exact CSS property to see other components that reference it. Select a related component to follow the same property into its implementation.

The docs build indexes component imports, common foundation helpers, recipe selectors, profile styles and Tailwind theme aliases. **Direct tokens** marks references that skip profile roles. Some roles end in a literal value. Structural primitives may have no styling references. The inspector shows root declarations and the browser’s computed custom properties for the active profile. The map includes optional variants and nested states, so use **Preview** to check which declarations win for a specific element. When adding new helper patterns, update `apps/web/index-system-map.ts` and the map tests.

## Add a profile

Load a stylesheet after the package stylesheet. The base roles on `:root` provide defaults. Rules scoped to a named profile only run when selected. This example changes control geometry and gives outlined actions a hover cue.

```css
:root[data-design-system="studio"] {
  --ui-control: 42px;
  --ui-control-radius: 4px;
  --ui-action-radius: 21px;
  --ui-field-radius: 3px;
  --ui-picker-radius: 7px;
  --ui-toggle-radius: var(--ui-action-radius);
  --ui-popup-trigger-radius: var(--ui-action-radius);
}

@layer components {
  :root[data-design-system="studio"] .ui-button.ui-outline:hover {
    text-decoration: underline;
  }
}
```

Set `document.documentElement.dataset.designSystem = "studio"`. For a full profile, define the palette, size scale, typography, action states, navigation, and overlays together. To offer it in this repo's picker, add `systems.studio` in [the docs profile list](../apps/web/src/components/showcase/design-systems.ts). Component code never needs a profile-name check.

## Verify a match

Start with the reference element that serves the same purpose. Trace its size to the winning CSS declaration, including overrides on its ancestors. For a list, measure `getBoundingClientRect().height` and consecutive `getBoundingClientRect().top` values within one group before adjusting icons or text. Record those measurements independently of the profile in [the design system tests](../apps/web/tests/design-systems.mjs). Check the last row against the first to catch accumulated spacing errors.

When introducing a role, compare both the standalone component and a nested use. Include the smallest size, the regular size, and the state that changes the layout. Capture the source property, the surrounding role and the measured result. Keep reference measurements separate from decisions made for missing sizes.

Run `pnpm test:systems` with Chrome installed or `CHROME_PATH` set to a Chromium executable. It also runs during `pnpm check`. The [catalog checks](../apps/web/tests/catalog-geometry.mjs) discover previews from the built home page and check shared control geometry and page overflow at 375px and 1280px in both profiles. Add a specific assertion for each new role, especially portaled content and deliberate exceptions such as the questionnaire's 44px mobile touch targets. The interaction tests also exercise both color modes, 1× and 2× content edges, focus, persistence and a third CSS-only profile.

For a direct comparison, supply one or both original archives. The test opens the files locally with page scripts disabled and HTTP requests blocked. It compares `getBoundingClientRect().height` and relative `getBoundingClientRect().top` across five ChatGPT project and chat entries and a Linear section heading followed by three issues.

```sh
CHATGPT_MHTML="/path/to/Evaluate Personal Website.mhtml" \
LINEAR_MHTML="/path/to/Issues › Assigned.mhtml" \
pnpm test:systems
```

The references are _Issues › Assigned.mhtml_ and _Evaluate Personal Website.mhtml_. The latter used `html[data-appearance-preset="codex"][data-theme="dark"]`. Its CSS sets `--thread-content-max-width` to `48rem`. The narrower rendered width in the saved layout depends on available space. The profiles use archived styles and computed measurements where available. Missing runtime values, unseen states, and components absent from a capture require extrapolation. The tests check selected properties, not whole-page screenshot equality.
