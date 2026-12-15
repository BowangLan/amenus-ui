# Amenus UI component roadmap

## From upstream to release

1. **Import.** Start with shadcn or another source. For shadcn, run `pnpm exec shadcn add <component> --cwd apps/web` from the workspace root. Keep the component in `packages/ui/src/components/`. Record its source beside the roadmap entry and preserve any required attribution.
2. **Adapt.** Customize the component for Amenus UI and preview it in `apps/web`. Leave the checkbox open while you iterate and annotate the entry as **In progress**. Check the relevant [reference measurements](design-systems.md#verify-a-match) and run `pnpm test:systems` when changing geometry or interaction states.
3. **Prepare for release.** Once you're satisfied with the component, add its distribution entry to `registry.json` → `items`. Run `pnpm check` and `pnpm build`. Verify the registry item installs into a separate shadcn project, then check it off as **Ready to publish**. For a docs recipe, verify the preview and usage example.
4. **Publish.** When the item is released, mark it **Published** and add a link to its public install URL or release.

A draft pushed to the public GitHub repository is visible as source code. The entry in `registry.json` → `items` controls whether it is offered as a registry install.

## Existing starter

- [ ] Amenus Core (`amenus-core`) — **In progress**. Listed in `registry.json` → `items[].name` as `amenus-core`. Distributes `packages/ui/src/lib/utils.ts`, `packages/ui/src/lib/foundation.ts`, the neutral `base.css` contract, `core.css`, `recipes.css`, `globals.css`, and the unified `profiles/{linear,chatgpt,notion,luma,cult}.css` stylesheets. The shared compact row recipe uses `--ui-menu-row` and a coarse-pointer minimum for items, labels, trace steps and accordion triggers. The [layout spacing scale](design-systems.md#layout-spacing) adapts the [shadcn Create](https://ui.shadcn.com/docs/changelog/2025-12-shadcn-create) Nova and Maia approach to profile roles. Linear, Notion, and Cult UI use compact spacing. ChatGPT and Luma use large spacing. Shared layouts, forms, overlays, rows, conversation components and blocks consume the scale. Clean consumer install verification pending.
- [x] Status Badge (`status-badge`) is previewed in the docs and listed in `registry.json` → `items[].name` as `status-badge` (with `registryDependencies: ["amenus-core"]`). Uses `cn` and semantic `--muted`, `--success`, and `--warning` tokens across all profiles. It uses compact padding inside table cells. Its install was verified in a clean consumer prior to the `amenus-core` dependency update.

## shadcn baseline

The checklist uses the general-purpose items with `items[].type` set to `registry:ui` in the [Base Nova registry](https://ui.shadcn.com/r/styles/base-nova/registry.json). The preset is set in `packages/ui/components.json` → `style`.

The [design system profiles](design-systems.md) build on a neutral `@layer base` fallback contract (`base.css`) and shared `@theme inline` + recipe entry (`core.css`), with each profile (`linear`, `chatgpt`, `notion`, `luma`, `cult`) packaged as a single self-contained file under `packages/ui/src/styles/profiles/` and optional fonts via `@amenus/ui/fonts/inter.css` and `@amenus/ui/fonts/geist.css`. The Linear adaptation uses the supplied _Issues › Assigned.mhtml_ archive. The theme uses saved HTML properties for dark surfaces, the startup CSS for light and raised surfaces, and the archived stylesheets for typography and control sizes. The row highlight comes from the saved row's `--row-highlighted-bg`. The light equivalent, panel shadow, and density-dependent strokes come from the theme generator referenced by the archive. Unresolved runtime colors and controls absent from the capture are approximations. The docs catalog previews the sidebar, toolbar, and grouped rows together. The ChatGPT profile uses the supplied _Evaluate Personal Website.mhtml_ archive, saved with `html[data-appearance-preset="codex"][data-theme="dark"]`, including the light palette in its stylesheets. The same limits apply to controls and states absent from this capture. All adaptations remain drafts.

- [ ] [Notion profile](design-systems.md#notion-database-controls) — **In progress**. Adapted from the supplied `Links 2 _ Default view _ Notion.mhtml` archive into `packages/ui/src/styles/profiles/notion.css` (included in `amenus-core`). Shared light and dark tokens and component roles are available in the catalog and system map. The archive supplies sidebar, toolbar, database and tag measurements. Verified neutral control hover, press and release against the saved filter and tab styles in both color schemes. The [border mappings](design-systems.md#notion-border-colors) distinguish opaque field and divider colors from translucent database and checkbox outlines. Unseen controls and states are approximations.

- [ ] [Luma profile](design-systems.md#luma-event-surfaces) — **In progress**. Adapted from the published `luma.com/discover` and `luma.com/fireworks-imk2` pages into `packages/ui/src/styles/profiles/luma.css` (included in `amenus-core`). Shared light and dark tokens and component roles are available in the catalog and system map. The pages supply the inverted action palette, the 30px/38px/44px control scale, and the pill actions against 8px fields. Controls, menus, and dialogs absent from the capture are approximations.

- [ ] [Cult UI profile](design-systems.md#cult-ui-controls-and-surfaces) — **In progress**. Adapted the [Cult UI homepage](https://www.cult-ui.com/) and [component docs](https://www.cult-ui.com/docs/components/dynamic-island) into `packages/ui/src/styles/profiles/cult.css` in `amenus-core`. The catalog and system map expose both schemes. The profile uses Geist, pill actions, soft shadows and 28px sidebar links with 2px gaps. Field, menu and dialog measurements are estimates.

### Foundations

- [ ] `avatar` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles). Sizes and fallback initials follow the profile scale. Added indexed fallback colors, presence, and profile controls. ChatGPT uses a 32px large avatar with 14px initials in Team access and Team chat. Large online indicators scale with the avatar.
- [ ] `badge` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles). Verified height, spacing, and corners in all three profiles. The Table preview uses Notion’s translucent blue and green tags. Counts use tabular figures.
- [ ] `button` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles with shared size, emphasis, intent, and icon-only variants). Commands use `--ui-action-radius`. The preview compares both `Button.radiusRole` choices with identical height, inset, and emphasis. ChatGPT buttons with text use `--ui-item-icon` for leading and trailing icons. PickerButton uses the entry field surface for popover-backed values. Added inline actions and swatches with contrast derived from the hex color.
- [ ] `button-group` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles with single dividers for horizontal and vertical groups and mirrored corners in RTL). The export preview checks `--ui-button-group-radius`, padding, and shared edges in both writing directions.
- [ ] `direction` — **In progress** (imported from shadcn `base-nova`)
- [ ] `kbd` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles). Keyboard hints hide on coarse pointers.
- [ ] `separator` — **In progress** (imported from shadcn `base-nova`)
- [ ] `toggle` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles). Default and outline toggles use `--ui-toggle-radius` with the standard control insets. Pressed outline toggles draw a single stroke. Favorite and star variants own pressed colors and icon fills.
- [ ] `toggle-group` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles). The joined time range preview uses the same logical edges as ButtonGroup and preserves the default label padding.

### Forms and inputs

- [ ] `checkbox` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles). ChatGPT derives `--ui-check` from `--ui-item-icon` to match the 16px row icons and radio controls. Unchecked Notion controls use the saved checkbox’s `--ca-borStrTra` stroke.
- [ ] `combobox` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles). The preview includes inline search and search in a popup. Notion popup search uses `--ui-combobox-search-border` at full opacity. Verified the picker radius on the value trigger and the field radius on both inline and focused popup search.
- [ ] `field` — **In progress** (imported from shadcn `base-nova`, adapted to Linear). Fields can shrink in narrow form grids. Field groups use section spacing and labels use the inline gap.
- [ ] `form` (not emitted as a file by shadcn `base-nova --all`)
- [ ] `input` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles with paired field and action sizes). The preview compares all four sizes with grouped fields and both pickers. Linear’s `--ui-field-radius` follows `--ui-picker-radius` at every size. Verified standalone and grouped inputs against both pickers at 1× and 2×. The Notion profile maps `--input` to the archive’s opaque `--c-borPri` values of `#e6e5e3` in light mode and `#383836` in dark mode.
- [ ] `input-group` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles with composer variant). Inline add-ons share the field inset and leave the text gap to the group. The outer frame matches the adjacent picker corners at each size, including when the input has focus. Numeric inputs use tabular figures and the composer handles leading input spacing.
- [ ] `input-otp` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles). The expanded layout distributes digits across the available width.
- [ ] `label` — **In progress** (imported from shadcn `base-nova`). Added compact rows, bordered choices and field headings. Row and heading icons follow `--ui-item-icon`, including the 16px ChatGPT notification icons.
- [ ] `native-select` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles with shared toolbar sizing). The trigger and wrapper stroke use `--ui-picker-radius`. Native padding reserves room for the caret. The wrapper paints the same Linear edge and low shadow as the custom picker.
- [ ] `radio-group` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles). Profile spacing and selection marks are checked separately.
- [ ] `select` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles). The default trigger uses `--ui-picker-radius` with standard sizing and insets. The preview compares all four `SelectTrigger.size` values on Dots, Plain, and Muted surfaces and shows a settings card. Linear’s `lg` trigger follows `general.displayNames-control` in _GeoSpatios › Documents.mhtml_. Checked the 30px height, margins, caret, background, and hover edge at 1× and 2×. Select and standalone Combobox triggers share the picker layout.
- [ ] `slider` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles)
- [ ] `switch` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles)
- [ ] `textarea` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles). Uses the field outline, radius, and text rhythm while retaining multiline sizing. The editor variant grows with content from the standard field minimum, with compact padding and vertical resizing.

### Feedback and status

- [ ] `alert` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles). Descriptions wrap long user input.
- [ ] `empty` — **In progress** (imported from shadcn `base-nova`, adapted to Linear). Added compact panel empty states.
- [ ] `progress` — **In progress** (imported from shadcn `base-nova`, adapted to Linear). Optional success feedback on completion respects reduced motion.
- [ ] `skeleton` — **In progress** (imported from shadcn `base-nova`). Added a value placeholder and reduced motion support.
- [ ] `sonner` (not included in shadcn `base-nova --all`)
- [ ] `spinner` — **In progress** (imported from shadcn `base-nova`). Respects reduced motion.
- [ ] `toast` — **In progress** (imported from shadcn `base-nova`, adapted to Linear)

### Layout and data display

- [ ] `accordion` — **In progress** (imported from shadcn `base-nova`, adapted to Linear). Compact questions follow shared row sizing and allow wrapping.
- [ ] `aspect-ratio` — **In progress** (imported from shadcn `base-nova`)
- [ ] `calendar` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles). Month navigation uses square icon buttons with `--ui-navigation-radius`. Day cells keep their range styling.
- [ ] `card` — **In progress** (imported from shadcn `base-nova`, adapted to Linear). The settings section in _GeoSpatios › Documents.mhtml_ supplies the raised surface and inset outline. Card and Select share `--shadow-low`. Default card headings scale with `--ui-text`, and the header reserves a separate column for actions when space is tight. Added list, centered and flush layouts, toolbar, metadata, status, metrics and result slots. Default and small cards share their profile inset across sections and nested slots.
- [ ] `carousel` — **In progress** (imported from shadcn `base-nova`)
- [ ] `chart` — **In progress** (imported from shadcn `base-nova`, adapted to Linear). The container owns its keyboard focus ring.
- [ ] `collapsible` — **In progress** (imported from shadcn `base-nova`). Added a section heading and a shared disclosure chevron.
- [ ] `item` — **In progress** (imported from shadcn `base-nova`, with profile-specific row highlights for links, buttons, and rows with controls using Linear's saved `--row-highlighted-bg`). Added compact and flush densities, task labels, selectable actions, and timeline entries.
- [ ] `resizable` — **In progress** (imported from shadcn `base-nova`). Panels support sidebar surfaces and handles highlight on focus.
- [ ] `scroll-area` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles)
- [ ] `table` — **In progress** (imported from shadcn `base-nova`, shares the Item highlight for hovered and expanded rows in all three profiles). Notion uses the saved database grid, 36px header, and 37px rows. Added flush tables, row headers, value labels and secondary descriptions.

### Navigation

- [ ] `breadcrumb` — **In progress** (imported from shadcn `base-nova`, adapted to Linear)
- [ ] `menubar` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles with triggers sized by the toolbar). Popups share the action menu layout. Menubar choices reserve a leading indicator column. Top-level triggers use `--ui-navigation-radius` and the shared control spacing. Small triggers size their icons. Icon-only triggers use `--ui-control-radius` and center the icon in a square matching the control height.
- [ ] `navigation-menu` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles with equal-height top-level links and triggers). The top row shares the control height and uses `--ui-navigation-radius`. Popup links retain content-based height.
- [ ] `pagination` — **In progress** (imported from shadcn `base-nova`). Previous and Next use the default action insets and become square icon buttons on narrow screens. The ellipsis shares the icon size and row height.
- [ ] `sidebar` — **In progress** (imported from shadcn `base-nova`, with ChatGPT icons calibrated against the supplied screenshot, Linear menu labels and icons using the sidebar theme’s `labelMuted` at rest, and inset edges using `bgBorderFaintThin`, `thinPixel`, and `shadowLow`). Verified `--ui-sidebar-row` and `--ui-sidebar-gap` against consecutive ChatGPT project and chat rows and Linear desktop links at 1× and 2×. Notion’s page links match five consecutive archived rows at 30px height and 31px between tops. The Notion inset sidebar draws the archive’s `--c-borSec` edge. Hover and selection use separate sidebar roles. The global sidebar shortcut yields to editors that handle the same keystroke. Added a title and compact nested menus. ChatGPT uses `data-sidebar="menu-button"` to keep the same 16px icon and label alignment on project disclosures and ordinary buttons.
- [ ] `tabs` — **In progress** (imported from shadcn `base-nova`, adapted to all three profiles with toolbar sizing and an issue views preview using sample data and the shared interactive row). Default tabs use `--ui-tab-radius` and standard button sizing. Preview section headers use the profile section height. Added a bordered strip for line tabs.

### Overlays and menus

- [ ] `alert-dialog` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles)
- [ ] `command` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles). Search uses the shared field height and results follow menu sizing. Inline search supports multi-line results with an icon and description.
- [ ] `context-menu` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles). Rows, selection marks, dividers, and submenus use the action menu layout from the Linear, ChatGPT, and Notion profiles.
- [ ] `dialog` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles)
- [ ] `drawer` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles)
- [ ] `dropdown-menu` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles). Linear uses the supplied Issues archive’s ActionMenu row, inset highlight, divider, and menu theme. The preview includes a group heading, submenu, and checked option. Notion’s desktop group label follows the menu section in the archive’s linked `UISpacePermissionGroupToken` bundle. Its 6px and 8px vertical margins combine with the 4px popup inset and 1px group gap. Verified keyboard and pointer states at 1× and 2×. The trigger uses `--ui-popup-trigger-radius` independently of the popup panel. ChatGPT menu icons and indicators share the compact item scale.
- [ ] `hover-card` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles)
- [ ] `popover` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles). The opening button follows `--ui-popup-trigger-radius`. Flush content fits embedded pickers.
- [ ] `sheet` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles). Added a padded body for reports.
- [ ] `tooltip` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles)

### AI and conversation

- [ ] `attachment` — **In progress** (imported from shadcn `base-nova`, adapted to Linear). Document media and grouped message corners use shared styling.
- [ ] `bubble` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles with incoming and outgoing variants). Long unbroken messages wrap within the bubble.
- [ ] `code-block` — **In progress** (imported from shadcn `base-nova`, adapted to Linear)
- [ ] `marker` — **In progress** (imported from shadcn `base-nova`). Separator markers use caption text.
- [ ] `message` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear, ChatGPT, and Notion profiles with interactive local conversation preview). The composer and message actions retain their own typography and icon sizes. Grouped content joins consecutive bubbles and attachments on the sender’s side.
- [ ] `message-scroller` — **In progress** (imported from shadcn `base-nova`)
- [ ] `questionnaire` — **In progress** (imported from shadcn `base-nova`, adapted to Linear, ChatGPT, and Notion). The three profiles share field and choice roles with a larger mobile touch target. Illustrated choices own their icon, selection and indicator styles.
- [ ] `trace` — **In progress** (imported from shadcn `base-nova`, adapted to Linear). The steps variant aligns duration labels and shares compact sizing across build states.

### Blocks

Each draft in `packages/ui/src/blocks/<id>.tsx` composes shared components for a specific task. The homepage previews them in a responsive grid based on the supplied gallery screenshot. Each `/blocks/<id>` page shows the live block, the full TSX source and links to the components it imports directly. The examples use local state and sample data. Gallery tests exercise all profiles in light and dark modes and check source links, line wrapping, and keyboard focus on return. None are listed in `registry.json` → `items[].name`.

All 16 blocks use shared variants for control sizing, interaction states and typography. The blocks own composition, responsive layout, and content-specific rendering such as the pairing illustration and chart shape. The architecture check flags common styling overrides and fixed numeric gaps in literal block classes. Composition gaps use the shared spacing roles.

- [ ] `workspace-sidebar` — **In progress**. Adapted from the supplied ChatGPT sidebar screenshot with search across chats and projects, pin controls and independent project disclosures.
- [ ] `contribution-history` — **In progress**. Adapted from the supplied gallery chart with keyboard-accessible monthly comparisons and a cumulative savings report.
- [ ] `savings-goal` — **In progress**. Adapted from the supplied milestone form with a responsive calendar picker, grouped currency input and inline validation. The date, amount and name share the field fill, corner radius and height.
- [ ] `team-access` — **In progress**. Original member directory and project role editor with compact profiles and a searchable invite dialog.
- [ ] `palette-browser` — **In progress**. Original five-palette carousel with favorites, swatch labels and individual or full palette copying.
- [ ] `launch-checklist` — **In progress**. Original collapsible task list with compact rows, a persistent progress summary and reset confirmation.
- [ ] `notification-settings` — **In progress**. Original email preferences with compact alert switches, an active alert count and a live digest schedule.
- [ ] `team-chat` — **In progress**. Original conversation with a PDF attachment, grouped replies, simulated receipts and a local composer, inspired by the supplied gallery.
- [ ] `invoice-history` — **In progress**. Original paginated billing table with invoice identifiers, issue dates, statuses and visible range.
- [ ] `file-browser` — **In progress**. Original resizable file browser with type-specific icons, row actions and a starred view.
- [ ] `note-editor` — **In progress**. Original bidirectional note editor with keyboard shortcuts, word count and a toolbar popover for adjusting the 14 px starting size. The editing menu uses a square ellipsis trigger. Font size and editing actions wrap together on narrow cards.
- [ ] `device-pairing` — **In progress**. Adapted the supplied gallery’s pairing flow to use a grouped demo code, with paste support and retry feedback.
- [ ] `build-monitor` — **In progress**. Original build monitor with compact step rows throughout the simulated build, expandable details and a copyable log.
- [ ] `workspace-setup` — **In progress**. Original onboarding questionnaire with illustrated workspace choices and confirmation.
- [ ] `city-picker` — **In progress**. Original city search with keyboard selection and a destination guide drawer.
- [ ] `help-center` — **In progress**. Original help center with topic filtering, compact questions and expandable answers.

### Docs recipes

- [ ] [Impact](design-systems.md#review-downstream-impact) — **In progress**. Original docs workflow at `/impact` and `/impact/<item>`. Reuses the system map index to trace shared styles and foundation helpers to live component examples, blocks and docs surfaces. Each item has its own detail route with a fixed header, upstream and downstream value links, and temporary typed overrides with reset. The color editor uses [react-colorful](https://github.com/omgovich/react-colorful) inside the shared Popover for continuous color and opacity adjustments. Sidebar navigation reuses the loaded index. The local `pnpm impact` command lists paths and compares screenshots. No registry item.

- [ ] [System map](design-systems.md#explore-the-system-map) — **In progress**. Original docs page at `/system-map` linking the component catalog, shared recipes, profile roles, and tokens. Indexes `base.css`, `core.css`, `recipes.css`, unified `profiles/*.css`, Base UI `state.slot` and `state.sidebar` hooks, compound profile selectors, and transitive variant helpers. Indexes layout spacing roles from the shared source and links the selected dependencies to Impact. No registry item.

- [ ] [Toolbar and navbar sizing](design-systems.md#align-controls-in-a-toolbar-or-navbar) — **In progress**. Shared Amenus UI `toolbarVariants` recipe previewed in the catalog header, component navigation, and iteration toolbar. Custom links using `ui-toolbar-item` share button spacing and use navigation corners.

- [ ] Conversation with a composer — **In progress** in the `message` preview. Uses local sample messages and the ChatGPT reference above.

- [ ] [Data Table](https://ui.shadcn.com/docs/components/base/data-table) with Table and TanStack Table.
- [ ] [Date Picker](https://ui.shadcn.com/docs/components/base/date-picker) with Calendar and Popover.
- [ ] [Typography](https://ui.shadcn.com/docs/typeset) for headings, body text, and prose.
