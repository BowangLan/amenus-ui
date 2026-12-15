# Amenus UI component roadmap

## From upstream to release

1. **Import.** Start with shadcn or another source. For shadcn, run `pnpm exec shadcn add <component> --cwd apps/web` from the workspace root. Keep the component in `packages/ui/src/components/`. Record its source beside the roadmap entry and preserve any required attribution.
2. **Adapt.** Customize the component for Amenus UI and preview it in `apps/web`. Leave the checkbox open while you iterate and annotate the entry as **In progress**. Check the relevant [reference measurements](design-systems.md#verify-a-match) and run `pnpm test:systems` when changing geometry or interaction states.
3. **Prepare for release.** Once you're satisfied with the component, add its distribution entry to `registry.json` → `items`. Run `pnpm check` and `pnpm build`. Verify the registry item installs into a separate shadcn project, then check it off as **Ready to publish**. For a docs recipe, verify the preview and usage example.
4. **Publish.** When the item is released, mark it **Published** and add a link to its public install URL or release.

A draft pushed to the public GitHub repository is visible as source code. The entry in `registry.json` → `items` controls whether it is offered as a registry install.

## Existing starter

- [ ] Amenus Core (`amenus-core`) — **In progress**. Listed in `registry.json` → `items[].name` as `amenus-core`. Distributes `packages/ui/src/lib/utils.ts`, `packages/ui/src/lib/foundation.ts`, the neutral `base.css` contract, `core.css`, `recipes.css`, `globals.css`, and the unified `profiles/{linear,chatgpt,notion,luma}.css` stylesheets. Clean consumer install verification pending.
- [x] Status Badge (`status-badge`) is previewed in the docs and listed in `registry.json` → `items[].name` as `status-badge` (with `registryDependencies: ["amenus-core"]`). Uses `cn` and semantic `--muted`, `--success`, and `--warning` tokens across all profiles. Its install was verified in a clean consumer prior to the `amenus-core` dependency update.

## shadcn baseline

The checklist uses the general-purpose items with `items[].type` set to `registry:ui` in the [Base Nova registry](https://ui.shadcn.com/r/styles/base-nova/registry.json). The preset is set in `packages/ui/components.json` → `style`.

The [design system profiles](design-systems.md) build on a neutral `@layer base` fallback contract (`base.css`) and shared `@theme inline` + recipe entry (`core.css`), with each profile (`linear`, `chatgpt`, `notion`, `luma`) packaged as a single self-contained file under `packages/ui/src/styles/profiles/` and Inter available opt-in via `@amenus/ui/fonts/inter.css`. The Linear adaptation uses the supplied _Issues › Assigned.mhtml_ archive. The theme uses saved HTML properties for dark surfaces, the startup CSS for light and raised surfaces, and the archived stylesheets for typography and control sizes. The row highlight comes from the saved row's `--row-highlighted-bg`. The light equivalent, panel shadow, and density-dependent strokes come from the theme generator referenced by the archive. Unresolved runtime colors and controls absent from the capture are approximations. The docs catalog previews the sidebar, toolbar, and grouped rows together. The ChatGPT profile uses the supplied _Evaluate Personal Website.mhtml_ archive, saved with `html[data-appearance-preset="codex"][data-theme="dark"]`, including the light palette in its stylesheets. The same limits apply to controls and states absent from this capture. All adaptations remain drafts.

- [ ] [Notion profile](design-systems.md#notion-database-controls) — **In progress**. Adapted from the supplied `Links 2 _ Default view _ Notion.mhtml` archive into `packages/ui/src/styles/profiles/notion.css` (included in `amenus-core`). Shared light and dark tokens and component roles are available in the catalog and system map. The archive supplies sidebar, toolbar, database and tag measurements. Verified neutral control hover, press and release against the saved filter and tab styles in both color schemes. The [border mappings](design-systems.md#notion-border-colors) distinguish opaque field and divider colors from translucent database and checkbox outlines. Unseen controls and states are approximations.

- [ ] [Luma profile](design-systems.md#luma-event-surfaces) — **In progress**. Adapted from the published `luma.com/discover` and `luma.com/fireworks-imk2` pages into `packages/ui/src/styles/profiles/luma.css` (included in `amenus-core`). Shared light and dark tokens and component roles are available in the catalog and system map. The pages supply the inverted action palette, the 30px/38px/44px control scale, and the pill actions against 8px fields. Controls, menus, and dialogs absent from the capture are approximations.

### Foundations

- [ ] `avatar` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles). Sizes and fallback initials follow the profile scale.
- [ ] `badge` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles). Verified height, spacing, and corners in all three profiles. The Table preview uses Notion’s translucent blue and green tags.
- [ ] `button` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles with shared size, emphasis, intent, and icon-only variants). Commands use `--ui-action-radius`. The preview compares both `Button.radiusRole` choices with identical height, inset, and emphasis.
- [ ] `button-group` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles with single dividers for horizontal and vertical groups and mirrored corners in RTL). The export preview checks `--ui-button-group-radius`, padding, and shared edges in both writing directions.
- [ ] `direction` — **In progress** (imported from shadcn `base-nova`)
- [ ] `kbd` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles)
- [ ] `separator` — **In progress** (imported from shadcn `base-nova`)
- [ ] `toggle` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles). Default and outline toggles use `--ui-toggle-radius` with the standard control insets. Pressed outline toggles draw a single stroke.
- [ ] `toggle-group` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles). The joined time range preview uses the same logical edges as ButtonGroup and preserves the default label padding.

### Forms and inputs

- [ ] `checkbox` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles). Verified the profile sizes and corner radii. Unchecked Notion controls use the saved checkbox’s `--ca-borStrTra` stroke.
- [ ] `combobox` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles). The preview includes inline search and search in a popup. Notion popup search uses `--ui-combobox-search-border` at full opacity. Verified the picker radius on the value trigger and the field radius on both inline and focused popup search.
- [ ] `field` — **In progress** (imported from shadcn `base-nova`, adapted to Linear)
- [ ] `form` (not emitted as a file by shadcn `base-nova --all`)
- [ ] `input` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles with paired field and action sizes). The preview compares all four sizes with grouped fields and both pickers. Linear’s `--ui-field-radius` follows `--ui-picker-radius` at every size. Verified standalone and grouped inputs against both pickers at 1× and 2×. The Notion profile maps `--input` to the archive’s opaque `--c-borPri` values of `#e6e5e3` in light mode and `#383836` in dark mode.
- [ ] `input-group` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles with composer variant). Inline add-ons share the field inset and leave the text gap to the group. The outer frame matches the adjacent picker corners at each size, including when the input has focus.
- [ ] `input-otp` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles)
- [ ] `label` — **In progress** (imported from shadcn `base-nova`)
- [ ] `native-select` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles with shared toolbar sizing). The trigger and wrapper stroke use `--ui-picker-radius`. Native padding reserves room for the caret. The wrapper paints the same Linear edge and low shadow as the custom picker.
- [ ] `radio-group` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles). Profile spacing and selection marks are checked separately.
- [ ] `select` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles). The default trigger uses `--ui-picker-radius` with standard sizing and insets. The preview compares all four `SelectTrigger.size` values on Dots, Plain, and Muted surfaces and shows a settings card. Linear’s `lg` trigger follows `general.displayNames-control` in _GeoSpatios › Documents.mhtml_. Checked the 30px height, margins, caret, background, and hover edge at 1× and 2×. Select and standalone Combobox triggers share the picker layout.
- [ ] `slider` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles)
- [ ] `switch` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles)
- [ ] `textarea` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles). Uses the field outline, radius, and text rhythm while retaining multiline sizing.

### Feedback and status

- [ ] `alert` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles)
- [ ] `empty` — **In progress** (imported from shadcn `base-nova`, adapted to Linear)
- [ ] `progress` — **In progress** (imported from shadcn `base-nova`, adapted to Linear)
- [ ] `skeleton` — **In progress** (imported from shadcn `base-nova`)
- [ ] `sonner` (not included in shadcn `base-nova --all`)
- [ ] `spinner` — **In progress** (imported from shadcn `base-nova`)
- [ ] `toast` — **In progress** (imported from shadcn `base-nova`, adapted to Linear)

### Layout and data display

- [ ] `accordion` — **In progress** (imported from shadcn `base-nova`, adapted to Linear)
- [ ] `aspect-ratio` — **In progress** (imported from shadcn `base-nova`)
- [ ] `calendar` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles). Month navigation uses square icon buttons with `--ui-navigation-radius`. Day cells keep their range styling.
- [ ] `card` — **In progress** (imported from shadcn `base-nova`, adapted to Linear). The settings section in _GeoSpatios › Documents.mhtml_ supplies the raised surface and inset outline. Card and Select share `--shadow-low`.
- [ ] `carousel` — **In progress** (imported from shadcn `base-nova`)
- [ ] `chart` — **In progress** (imported from shadcn `base-nova`, adapted to Linear)
- [ ] `collapsible` — **In progress** (imported from shadcn `base-nova`)
- [ ] `item` — **In progress** (imported from shadcn `base-nova`, with profile-specific row highlights for links, buttons, and rows with controls using Linear's saved `--row-highlighted-bg`)
- [ ] `resizable` — **In progress** (imported from shadcn `base-nova`)
- [ ] `scroll-area` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles)
- [ ] `table` — **In progress** (imported from shadcn `base-nova`, shares the Item highlight for hovered and expanded rows in all three profiles). Notion uses the saved database grid, 36px header, and 37px rows.

### Navigation

- [ ] `breadcrumb` — **In progress** (imported from shadcn `base-nova`, adapted to Linear)
- [ ] `menubar` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles with triggers sized by the toolbar). Popups share the action menu layout. Menubar choices reserve a leading indicator column. Top-level triggers use `--ui-navigation-radius` and the shared control spacing.
- [ ] `navigation-menu` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles with equal-height top-level links and triggers). The top row shares the control height and uses `--ui-navigation-radius`. Popup links retain content-based height.
- [ ] `pagination` — **In progress** (imported from shadcn `base-nova`). Previous and Next use the default action insets and become square icon buttons on narrow screens. The ellipsis shares the icon size and row height.
- [ ] `sidebar` — **In progress** (imported from shadcn `base-nova`, with ChatGPT icons calibrated against the supplied screenshot, Linear menu labels and icons using the sidebar theme’s `labelMuted` at rest, and inset edges using `bgBorderFaintThin`, `thinPixel`, and `shadowLow`). Verified `--ui-sidebar-row` and `--ui-sidebar-gap` against consecutive ChatGPT project and chat rows and Linear desktop links at 1× and 2×. Notion’s page links match five consecutive archived rows at 30px height and 31px between tops. The Notion inset sidebar draws the archive’s `--c-borSec` edge. Hover and selection use separate sidebar roles.
- [ ] `tabs` — **In progress** (imported from shadcn `base-nova`, adapted to all three profiles with toolbar sizing and an issue views preview using sample data and the shared interactive row). Default tabs use `--ui-tab-radius` and standard button sizing. Preview section headers use the profile section height.

### Overlays and menus

- [ ] `alert-dialog` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles)
- [ ] `command` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles). Search uses the shared field height and results follow menu sizing.
- [ ] `context-menu` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles). Rows, selection marks, dividers, and submenus use the action menu layout from the Linear, ChatGPT, and Notion profiles.
- [ ] `dialog` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles)
- [ ] `drawer` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles)
- [ ] `dropdown-menu` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles). Linear uses the supplied Issues archive’s ActionMenu row, inset highlight, divider, and menu theme. The preview includes a group heading, submenu, and checked option. Notion’s desktop group label follows the menu section in the archive’s linked `UISpacePermissionGroupToken` bundle. Its 6px and 8px vertical margins combine with the 4px popup inset and 1px group gap. Verified keyboard and pointer states at 1× and 2×. The trigger uses `--ui-popup-trigger-radius` independently of the popup panel.
- [ ] `hover-card` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles)
- [ ] `popover` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles). The opening button follows `--ui-popup-trigger-radius`.
- [ ] `sheet` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles)
- [ ] `tooltip` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles)

### AI and conversation

- [ ] `attachment` — **In progress** (imported from shadcn `base-nova`, adapted to Linear)
- [ ] `bubble` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles with incoming and outgoing variants)
- [ ] `code-block` — **In progress** (imported from shadcn `base-nova`, adapted to Linear)
- [ ] `marker` — **In progress** (imported from shadcn `base-nova`)
- [ ] `message` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles with interactive local conversation preview). The composer and message actions retain their own typography and icon sizes.
- [ ] `message-scroller` — **In progress** (imported from shadcn `base-nova`)
- [ ] `questionnaire` — **In progress** (imported from shadcn `base-nova`, adapted to Linear, ChatGPT, and Notion). The three profiles share field and choice roles with a larger mobile touch target.
- [ ] `trace` — **In progress** (imported from shadcn `base-nova`, adapted to Linear)

### Docs recipes

- [ ] [System map](design-systems.md#explore-the-system-map) — **In progress**. Original docs page at `/system-map` linking the component catalog, shared recipes, profile roles, and tokens. Indexes `base.css`, `core.css`, `recipes.css`, unified `profiles/*.css`, Base UI `state.slot` hooks, compound profile selectors, and transitive variant helpers. Uses the local shared source and has no registry item.

- [ ] [Toolbar and navbar sizing](design-systems.md#align-controls-in-a-toolbar-or-navbar) — **In progress**. Shared Amenus UI `toolbarVariants` recipe previewed in the catalog header, component navigation, and iteration toolbar. Custom links using `ui-toolbar-item` share button spacing and use navigation corners.

- [ ] Conversation with a composer — **In progress** in the `message` preview. Uses local sample messages and the ChatGPT reference above.

- [ ] [Data Table](https://ui.shadcn.com/docs/components/base/data-table) with Table and TanStack Table.
- [ ] [Date Picker](https://ui.shadcn.com/docs/components/base/date-picker) with Calendar and Popover.
- [ ] [Typography](https://ui.shadcn.com/docs/typeset) for headings, body text, and prose.
