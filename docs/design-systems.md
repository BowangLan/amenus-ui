# Design system profiles

**The profile specification documents design intent. The profile configuration implements it. The design system guarantees its correct propagation.**

The same component tree works with the neutral base or any installed profile. Adding a profile changes the available configuration. Components and blocks continue to use the same APIs. Start with [where decisions live](#where-decisions-live). To create or review a profile, use the [specification guide](profile-spec.md), [cloning workflow](profile-cloning.md) and [individual specs](roadmap.md#design-system-profiles).

For the reasoning behind shared defaults, known gaps and regression checks, see the [profile maintenance guide](token-audit/README.md).

## Stylesheet setup

Import all profiles together with `@amenus/ui/globals.css`, or import `@amenus/ui/core.css` with only the profile(s) you need. Because `core.css` uses `@import "tailwindcss" source(none);` and scans `@amenus/ui` via `@source "../";`, add `@source` for your own application files in your Tailwind entry stylesheet:

```css
/* All profiles */
@import "@amenus/ui/globals.css";
@source "./";
```

```css
/* Replace studio with an installed profile ID. */
@import "@amenus/ui/core.css";
@import "@amenus/ui/profiles/studio.css";
@source "./";
```

Importing `@amenus/ui/core.css` alone loads the neutral fallback contract in [neutral.json](../packages/ui/src/styles/neutral.json), the Tailwind `@theme inline` aliases, and shared component recipes without shipping any built-in profile. Load optional fonts from `@amenus/ui/fonts/` when the application does not already provide the families named in the profile.

## Select a profile and color scheme

Set the profile on the document root so popups portaled to `body` inherit the same system:

```ts
document.documentElement.dataset.designSystem = "studio"
document.documentElement.classList.toggle("dark", true)
```

Use the ID in the installed profile’s `profile.json`. Omitting the attribute uses the neutral base, including when all profiles are loaded. The docs picker also offers **Neutral base** explicitly. A profile can also match a descendant container. For a CSS-only subtree, supply a portal container in the same scope or apply the profile at the root. The [runtime provider](json-profile-architecture.md#5-runtime-api-scoping--customization) creates a matching portal host under the document body so clipped ancestors cannot trap the overlay.

The nearest explicit `.light` or `.dark` boundary wins. Opt into OS preferences with `.system` or `data-color-scheme="system"`. The default is light. The `html.dark` class controls `color-scheme` at the document root independently of the profile. Scheme boundaries can sit above or below a provider. Applications can render both attributes on the server. Only the docs picker saves the profile in `localStorage["amenus.designSystem"]`. Switching profiles leaves focusable elements, form values, and React state mounted.

For runtime JSON profiles, use `withTokens()` to change a brand and recompute references before translation. CSS edits to a single property cannot recompute JSON expressions. The CSS examples below target compiled profiles.

**Browser support:** The supported minimums are Safari 17.5+, Chrome 123+ and Firefox 146+. Profiles use `light-dark()`, relative color syntax and CSS `@scope`. The Firefox minimum comes from `@scope`, which stops a parent recipe at the next provider.

## Override tokens for your brand

Both [neutral.json](../packages/ui/src/styles/neutral.json) and every profile file define their palette tokens and `--ui-*` roles inside `@layer base`. Unlayered `:root` declarations in your application stylesheet therefore win over any active profile without `!important` or matching `[data-design-system]` specificity:

```css
:root {
  --primary: light-dark(#0f766e, #2dd4bf);
  --primary-foreground: light-dark(#ffffff, #042f2e);
  --ring: var(--primary);
  --ui-action-radius: 10px;
}
```

## Layout spacing

[shadcn Create](https://ui.shadcn.com/docs/changelog/2025-12-shadcn-create) varies spacing by style and component size. For example, the [Nova card](https://ui.shadcn.com/r/styles/base-nova/card.json) uses Tailwind steps 4 and 3 for default and small cards. The [Maia card](https://ui.shadcn.com/r/styles/base-maia/card.json) uses 6 and 4. Both reuse the chosen step for padding and gaps. These are two useful scales. Each individual spec explains the choice of spacing.

Amenus applies the same idea at runtime. Each profile declares the full scale so a nested profile can reset its parent's spacing.

| Role                 | Use                                                     | Compact (neutral) | Large |
| -------------------- | ------------------------------------------------------- | ----------------- | ----- |
| `--ui-space-detail`  | Title to description                                    | 4px               | 6px   |
| `--ui-space-tight`   | Status icon to text, small attachments                  | 6px               | 8px   |
| `--ui-space-inline`  | Label to field, adjacent actions, compact row inset     | 8px               | 10px  |
| `--ui-space-row`     | Compact row icon to label, popover padding              | 10px              | 12px  |
| `--ui-space-group`   | Small card inset and gap, related content               | 12px              | 16px  |
| `--ui-space-section` | Default card inset and gap, field groups, dialog gutter | 16px              | 20px  |
| `--ui-space-display` | Centered card vertical padding, empty states            | 24px              | 28px  |

Use these roles for composition. A form can use `className="grid gap-(--ui-space-section)"` and an action row can use `className="flex gap-(--ui-space-inline)"`. A card supplies its own inset to its header, content, footer and flush table through `--card-spacing`. A flush card keeps zero outer padding. Override `--ui-dialog-gutter` separately when a dialog needs a different inset and section gap.

Keep measured control, picker, sidebar and menu metrics on their dedicated roles. Changing layout spacing leaves Tailwind's global `--spacing`, icon sizes, control heights and touch minimums intact. To check a profile, switch between profiles with different scales in the Card and Field previews and inspect the Savings goal block. Search for `--ui-space-section` on the system map to find consumers.

## Author a component

Use Tailwind `leading-normal` (unitless `1.5`) for all control text, including nested labels, descriptions, shortcuts, menu and sidebar rows, fields and badges. The shared rule in `recipes.css` applies across profiles. Include new control surfaces in that rule. Adjust padding or minimum height to fit the text. Keep prose and message typography independent.

Choose the meaning, emphasis, and size independently. Omit `intent` when the surrounding surface should decide the default action. A toolbar action and a composer submission can resolve to different fills.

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
import { Settings } from "@amenus/ui/lib/icons"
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

The row resolves `--toolbar-control-height` from the profile's existing control scale. Omitting `size` uses `--ui-control`. The compact example uses `--ui-control-sm`. The separate `--ui-toolbar-height` describes the whole bar including space around the controls. The recipe leaves the element and its accessibility semantics to the caller.

## Match the control to its context

The height scale aligns controls on the same row. Other properties follow the control's purpose. The `input` preview pairs fields with actions, grouped inputs, native selects and custom pickers at all four sizes.

| Size prop | Height role       |
| --------- | ----------------- |
| `xs`      | `--ui-control-xs` |
| `sm`      | `--ui-control-sm` |
| `default` | `--ui-control`    |
| `lg`      | `--ui-control-lg` |

Omitting `size` and passing `size="default"` use the same `controlSizes.default` class. Single-line controls start with the following spacing roles. A compiled profile can set `control.sizes.default.fieldPaddingInline` to give fields and pickers a different inset from actions while preserving their shared height. Measure field text from the field edge and button labels from the button edge.

| Role                  | CSS property                             |
| --------------------- | ---------------------------------------- |
| `--ui-control-gutter` | `padding-inline`                         |
| `--ui-control-gap`    | `gap` between icon and label             |
| `--ui-control-text`   | `font-size` for action and picker labels |

- `fieldVariants.surface` assigns the outline to the entry, picker, or containing group. An inline group uses `--ui-field-gutter` at its outside edges and `--ui-field-gap` between the add-on and editable text. The group supplies these values to its nested input. Editable text keeps its own type scale and mobile sizing.
- `SelectTrigger` and a standalone `ComboboxTrigger` with a label use `pickerTriggerVariants`. The default caret sits in the row like a trailing icon. A combobox with an inline search field already has an `InputGroup` frame. `NativeSelect` reserves the same space in `padding-inline-end` by adding the caret width and `--ui-picker-gap` to `--ui-picker-gutter`. Both icons sit the same distance from the outer edge.
- Icon-only actions center their icon in a square. Calendar month controls and pagination links with hidden labels use the same square dimensions.
- `ButtonGroup` and `ToggleGroup` with `spacing={0}` share `joinedControlEdges`. The group keeps each control’s padding and flattens the corners where controls touch. The preceding control owns the divider unless a separator is present. Vertical groups cap the corner radius at half the row height to protect the label.
- `--ui-menu-icon` sizes a leading graphic. `--ui-menu-indicator` sizes the selected mark and reserves its column. `--ui-menu-row` is a minimum so longer menu text can wrap.
- Pair avatar diameters and fallback type sizes so two initials and the online indicator fit.
- `--ui-sidebar-hover` and `--sidebar-accent` distinguish hovered and selected navigation entries.

## Choose corners by purpose

| Profile setting      | Used for                                                       |
| -------------------- | -------------------------------------------------------------- |
| `--ui-action-radius` | Buttons that perform a command                                 |
| `--ui-picker-radius` | Default Select, NativeSelect, and standalone Combobox triggers |
| `--ui-field-radius`  | Text inputs, search bars, and input groups                     |

`--ui-control-radius` supplies the base radius for pickers. A combobox with search in its popup uses the picker radius on the trigger and the field radius on the focused input. The popup panel uses `--ui-popup-radius` and option highlights use `--ui-menu-radius`.

Set these aliases on the profile root to choose a family for each use. The default is `var(--ui-picker-radius)`.

- `--ui-popup-trigger-radius` controls dropdown and popover triggers, including triggers rendered with a Button.
- `--ui-toggle-radius` controls toggles and buttons with `aria-pressed`. `--ui-tab-radius` controls standard tabs.
- `--ui-navigation-radius` controls navigation, pagination, calendar month arrows, and non-solid toolbar actions.
- `--ui-button-group-radius` controls the outside corners of joined buttons and labels.

For a single exception, use `<Button radiusRole="action">` or `<Button radiusRole="picker">`. Either choice follows the active profile as it changes. It leaves height, padding, and emphasis intact.

## Action menus

`overlayVariants({ surface: "menu" })` applies `ui-action-menu` to dropdowns, context menus and menubar popups. `actionMenuItemVariants({ indicator: "start" })` reserves the leading column for a choice and `indicator: "end"` reserves the trailing column. The picker surface `overlayVariants({ surface: "list" })` and inline command results retain their own option geometry.

## List rows and content edges

`SidebarMenuButton` uses `--ui-sidebar-row` for its default hit area. `SidebarMenu` applies `--ui-sidebar-gap` between items.

`Item` uses `--ui-row-hover` when rendered as a link or button. Use `<Item interactive>` for a row with its own controls, such as a checkbox. This prop adds visual feedback only. The controls retain their keyboard behavior. `TableRow` shares the highlight and keeps `--selected` for selection.

Use `ui-content-frame` for a panel and `ui-content-divider` for a header's bottom edge. Both use `--ui-content-border` and `--ui-content-border-width`.

## Where decisions live

1. **Neutral base & core entry.** [neutral.json](../packages/ui/src/styles/neutral.json) defines the neutral fallback palette and every shared `--ui-*` role inside `@layer base`. [core.css](../packages/ui/src/styles/core.css) loads Tailwind (`source(none)` + `@source "../"`), `@theme inline` utility aliases, base element rules, `base.generated.css`, and `recipes.css`. [globals.css](../packages/ui/src/styles/globals.css) imports `core.css` plus all built-in profiles.
2. **Profiles.** Each [profile directory](../packages/ui/src/styles/profiles) contains the design intent in `spec.md`, and identity, optional fonts, token maps and component settings in `profile.json`. The compiler places tokens in `@layer base` and scoped refinements in `@layer components`. A role such as `--ui-action` selects a default solid fill. Optional `reference.json` maps source elements to previews for comparison.
3. **Shared recipes.** [Foundation variants](../packages/ui/src/lib/foundation.ts) translate props into classes with Class Variance Authority. [Component CSS](../packages/ui/src/styles/recipes.css) resolves them against the active profile (or the neutral base). For example, `overlayVariants({ surface: "list" })` shares menu elevation and motion while leaving padding to the scrolling list. A profile can style a part such as `[data-slot="switch-thumb"]` and states such as `[data-checked]`, `:focus-visible`, or `[aria-expanded="true"]` directly.
4. **Components.** React and Base UI own structure, behavior, and accessibility. Use a shared role for a decision that travels across components. Keep a local detail such as the switch thumb's travel calculation in its recipe. Put profile rules in `@layer components` so caller utilities can override them.

## Explore the system map

Open **System map** in the catalog or go directly to `/system-map/button`. Select a component and a recipe, then follow a profile property to its tokens. For example, `.ui-solid` uses `--ui-action`, which resolves to the active profile’s default action token. Search for an exact CSS property to see other components that reference it. Select a related component to follow the same property into its implementation.

The Studio build indexes `base.generated.css`, `core.css`, `recipes.css`, each profile in `styles/profiles/`, component imports, foundation helpers, Base UI `state.slot` hooks, and Tailwind theme aliases. **Direct tokens** marks references that skip profile roles. Some roles end in a literal value. Structural primitives may have no styling references. The inspector shows declared profile values and the browser’s computed custom properties for the active profile. The map includes optional variants and nested states, so use **Preview** to check which declarations win for a specific element. When adding new helper patterns, update `apps/studio/index-system-map.ts` and the map tests.

## Review downstream impact

Follow the [Impact workflow](impact.md) before changing layers 1–3. Trace the consumers, capture a baseline, compare both schemes and exercise the affected states in components and blocks.

## Add a profile

Write `profile.json` and `spec.md` in a new directory under [profiles](../packages/ui/src/styles/profiles). The [neutral configuration](../packages/ui/src/styles/neutral.json) supplies fallback tokens. Specify only the values you want to change.

```json
{
  "id": "studio",
  "name": "Studio",
  "tokens": {
    "standard": {
      "--ui-control": "30px",
      "--ui-action-radius": "15px",
      "--ui-toggle-radius": "var(--ui-action-radius)",
      "--ui-field-radius": "3px"
    },
    "dark": { "--ui-action-radius": "12px" }
  },
  "components": {
    "button": { "labeled": { "sizes": { "sm": { "iconSize": "14px", "gap": "6px" } } } },
    "sidebar": { "item": { "selectedFeedback": "layered" } }
  }
}
```

Run `pnpm prepare` to regenerate CSS. Installation, Vite, the registry build and local verification also generate it. Public imports remain `@amenus/ui/core.css`, `@amenus/ui/globals.css` and `@amenus/ui/profiles/studio.css`. Generated styles are ignored by Git. The registry distributes compiled CSS, so consuming applications need no compiler.

### Configuration fields

- [ProfileConfig](../scripts/profile-compiler.mts) defines the JSON shape. Values are CSS strings including units. Keep expressions such as `var()`, `light-dark()`, shadows and `color-mix()` intact so the browser resolves them in context.
- `tokens.standard` applies to the profile scope. `dark` follows the nearest scheme boundary, including the provider itself. The compiler rebinds aliases that depend on scheme-specific overrides when the scheme changes inside the provider. `retina` and `retinaDark` apply at 2dppx and above. A named profile inherits the neutral base and must override at least one contract role. Use private tokens for related values within a profile.
- [ComponentOverrides](../scripts/profile-fields.generated.d.ts) lists the supported settings and preset names. Omission leaves the shared recipe in charge. Neutral component overrides are excluded from named profile subtrees. A preset can enable several coordinated rules. For instance, `picker.frame` set to `painted` uses `background`, `strokeColor`, `strokeWidth`, `shadow` and `duration` for both native wrappers and custom triggers.
- To support a new behavior, add a reusable [recipe](../scripts/profile-recipes) and a propagation test in [the compiler suite](../scripts/profile-compiler.test.mjs). Selectors and state handling live in recipes. A selector array nests rules in order. Reference settings with `$button.labeled.sizes.sm.iconSize` in a declaration template. Use `when` to gate a preset and `requires` for its essential inputs. Run `pnpm profiles:types` and `pnpm test:verification`. The compiler rejects unknown fields, inactive inputs and raw declaration blocks.

Set `document.documentElement.dataset.designSystem = "studio"` (or apply `data-design-system="studio"` to a subtree). To add a built-in profile, follow the [cloning workflow](profile-cloning.md). Component code never needs a profile-name check.

## Verify a match

Use the [reference comparison workflow](profile-cloning.md#verify-a-match) to check source evidence against a preview. Run `pnpm check:profiles --profile <id>` for package consistency and `pnpm verify <item> --affected --profile <id>` for targeted propagation checks. Review the result against the [individual spec](roadmap.md#design-system-profiles) before approving a change.
