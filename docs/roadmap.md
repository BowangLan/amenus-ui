# Amenus UI component roadmap

## From upstream to release

1. **Import.** Start with shadcn or another source. For shadcn, run `pnpm exec shadcn add <component> --cwd apps/studio` from the workspace root. Keep the component in `packages/ui/src/components/`. Record its source beside the roadmap entry and preserve any required attribution.
2. **Adapt.** Customize the component for Amenus UI and preview it in `apps/studio`. Leave the checkbox open while you iterate and annotate the entry as **In progress**. Check the relevant [reference measurements](profile-cloning.md#verify-a-match) and run `pnpm test:systems` when changing geometry or interaction states.
3. **Prepare for release.** Once you're satisfied with the component, add its distribution entry to `registry.json` → `items`. Run `pnpm check` and `pnpm build`. Verify the registry item installs into a separate shadcn project, then check it off as **Ready to publish**. For a docs recipe, verify the preview and usage example.
4. **Publish.** When the item is released, mark it **Published** and add a link to its public install URL or release.

A draft pushed to the public GitHub repository is visible as source code. The entry in `registry.json` → `items` controls whether it is offered as a registry install.

## Shared icons

Components, blocks, and docs use [Hugeicons Free](https://hugeicons.com/) Stroke Rounded through `packages/ui/src/lib/icons.ts`. The free package supplies the glyphs and `@hugeicons/react` renders them. Profiles control icon sizes. Neither current registry item uses the icon module.

## Existing starter

- [ ] Amenus Core (`amenus-core`) — **In progress**. Listed in `registry.json` → `items[].name` as `amenus-core`. Distributes `packages/ui/src/lib/utils.ts`, `packages/ui/src/system/recipes/hooks.ts`, the neutral `base.generated.css` contract translated from the standalone JSON profile, `core.css`, `component-recipes.generated.css`, `globals.css`, `profiles.generated.css`, and profile stylesheets compiled from each `profile.json`. The default field fill mixes 30% `--input` with 70% transparent. Profiles can opt into opaque fields. Nested schemes, scoped recipes, semantic intent ramps and easing roles now share contract checks. All control text uses `leading-normal` across profiles, including nested labels and badge text. The shared compact row recipe uses `--ui-menu-row` and a coarse-pointer minimum for items, labels, trace steps and accordion triggers. The [layout spacing scale](design-systems.md#layout-spacing) adapts the [shadcn Create](https://ui.shadcn.com/docs/changelog/2025-12-shadcn-create) Nova and Maia approach to profile roles. Shared layouts, forms, overlays, rows, conversation components and blocks consume the scale. Clean consumer install verification pending.
- [ ] Status Badge (`status-badge`) is previewed in the docs and listed in `registry.json` → `items[].name` as `status-badge` (with `registryDependencies: ["amenus-core"]`). Typed recipe cutover in progress. The recipe owns semantic colors, dot styling, and table-cell density; Core ships the generated component stylesheet. Reverify a clean registry install before release. It uses compact padding inside table cells. Its install was verified in a clean consumer prior to the `amenus-core` dependency update. Success and warning share intent tints with other controls.

## shadcn baseline

The checklist uses the general-purpose items with `items[].type` set to `registry:ui` in the [Base Nova registry](https://ui.shadcn.com/r/styles/base-nova/registry.json). The preset is set in `packages/ui/components.json` → `style`.

## Design system profiles

The [JSON migration preview](json-profile-migration-status.md) documents the installed, standalone JSON profiles.

Each draft links to its own specification, including the original sources, design decisions, measurements and remaining gaps. The catalog and System map use the profile packages in `packages/ui/src/styles/profiles/<id>/`. The registry build includes their styles in `amenus-core`. Profiles have no separate registry items. See the [design system guide](design-systems.md), [specification guide](profile-spec.md) and [cloning workflow](profile-cloning.md).

- [ ] [Vercel](../packages/ui/src/styles/profiles/vercel/spec.md) — **In progress**. Adapted from public Geist buttons, fields and menu triggers. Authenticated dashboard surfaces remain unverified.
- [ ] [Linear](../packages/ui/src/styles/profiles/linear/spec.md) — **In progress**. [Source archives](../packages/ui/src/styles/profiles/linear/spec.md#sources-and-scope).
- [ ] [ChatGPT](../packages/ui/src/styles/profiles/chatgpt/spec.md) — **In progress**. [Source archive and screenshot](../packages/ui/src/styles/profiles/chatgpt/spec.md#sources-and-scope).
- [ ] [Cursor](../packages/ui/src/styles/profiles/cursor/spec.md) — **In progress**. [Desktop chat screenshot](../packages/ui/src/styles/profiles/cursor/spec.md#sources-and-scope).
- [ ] [Notion](../packages/ui/src/styles/profiles/notion/spec.md) — **In progress**. [Source archive](../packages/ui/src/styles/profiles/notion/spec.md#sources-and-scope).
- [ ] [Luma](../packages/ui/src/styles/profiles/luma/spec.md) — **In progress**. [Source pages](../packages/ui/src/styles/profiles/luma/spec.md#sources-and-scope).
- [ ] [Cult UI](../packages/ui/src/styles/profiles/cult/spec.md) — **In progress**. [Source pages](../packages/ui/src/styles/profiles/cult/spec.md#sources-and-scope).
- [ ] [Framer](../packages/ui/src/styles/profiles/framer/spec.md) — **In progress**. [Project dashboard and editor archives](../packages/ui/src/styles/profiles/framer/spec.md#sources-and-scope).

The [JSON-profile migration](json-profile-migration-status.md) remains in
progress. Typed component recipe ports and runtime profile cloning are on the
draft branch; the installed profiles are not approved for cutover yet.

- [ ] [YouTube](../packages/ui/src/styles/profiles/youtube/spec.md) — **In progress**. Desktop Home reference and scoped recreation; both color schemes are available.

## Studio recreations

Interactive page studies use the installed Amenus component library with local
demo content. They are not standalone registry items.

- [ ] YouTube home feed — Studio draft. Reference: [YouTube home](https://www.youtube.com/). Browse, search, and preview a fixture video.
- [ ] YouTube watch page — Studio draft. Reference: [YouTube watch page](https://www.youtube.com/watch?v=aqz-KE-bpKQ), [desktop watch screenshot](https://9to5google.com/2025/10/15/what-do-you-think-of-youtubes-new-video-player-redesign-poll/), and [YouTube Up next](https://services.google.com/fh/files/misc/how-youtube-recommends-videos.pdf). Full-width shell, player and metadata beside related videos, mobile stacked layout, and silent local demo playback.
- [ ] Linear issues workspace — Studio draft. Reference: [Linear issue views](https://linear.app/docs/issue-views). Browse grouped issues and open a local detail view.
  - Keep the Linear recreation a consumer of the shared library and Linear profile. Compose layout with standard utilities; do not add recreation stylesheets, inline styles, or selectors that override component internals.
  - Exposed gaps: `CommandItem` has a trailing selection check, not a leading checkbox with hover reveal; `SidebarMenuSubButton` does not use the same full-width hit area as top-level buttons; Linear's label/status colors and compact issue-row sizing are not exposed through shared, profile-driven components. Leave these visible until they can be addressed in the library or profile.

## Components

### Foundations

- [ ] `avatar` — **In progress** (imported from shadcn `base-nova`). Sizes and fallback initials follow the profile scale. Added indexed fallback colors, presence, and profile controls. Large online indicators scale with the avatar. Indexed initials use dedicated tints and wrap negative indices.
- [ ] `badge` — **In progress** (imported from shadcn `base-nova`). Verified height, spacing, and corners. Counts use tabular figures. Soft success, warning, and danger badges use the matching intent border.
- [ ] `button` — **In progress** (imported from shadcn `base-nova`, with shared size, emphasis, intent, and icon-only variants). Commands use `--ui-action-radius`. Soft success, warning, and danger buttons use the matching intent border. Soft danger buttons, including `destructive`, have no shadow. Neutral labeled buttons use 6px horizontal padding, a 4px gap, 12px text and 12px icons at `xs` (20px high), and 8px padding, a 5px gap, 13px text and 14px icons at `sm` (24px high). The preview shows text, icon with text, and icon-only buttons for every variant and control size, plus the small outline “Copy palette” example from Palette browser. It compares both `Button.radiusRole` choices with identical height, inset, and emphasis. PickerButton uses the entry field surface for popover-backed values. Added inline actions and swatches with contrast derived from the hex color. Disabled surfaces and inline focus widths follow shared roles. Explicit inline icon markers use size-specific insets. Loading remains a separate API task.
- [ ] `button-group` — **In progress** (imported from shadcn `base-nova`, with single dividers for horizontal and vertical groups and mirrored corners in RTL). The export preview checks `--ui-button-group-radius`, padding, and shared edges in both writing directions.
- [ ] `direction` — **In progress** (imported from shadcn `base-nova`)
- [ ] `kbd` — **In progress** (imported from shadcn `base-nova`). Keyboard hints hide on coarse pointers. Shortcut text uses the micro type role.
- [ ] `separator` — **In progress** (imported from shadcn `base-nova`). Both axes follow content stroke color and width. Typed recipe migration in draft.
- [ ] `toggle` — **In progress** (imported from shadcn `base-nova`). Default and outline toggles use `--ui-toggle-radius` with the standard control insets. Pressed outline toggles draw a single stroke. Favorite and star variants own pressed colors and icon fills.
- [ ] `toggle-group` — **In progress** (imported from shadcn `base-nova`). The joined time range preview uses the same logical edges as ButtonGroup and preserves the default label padding.

### Forms and inputs

- [ ] `checkbox` — **In progress** (imported from shadcn `base-nova`). Mixed selection shows a minus on the selected surface. Coarse pointers get extra hit space.
- [ ] `combobox` — **In progress** (imported from shadcn `base-nova`). The preview includes inline search and search in a popup. Verified the picker radius on the value trigger and the field radius on both inline and focused popup search. Scoped search popups use the field fill and chips keep invalid focus visible. Typed recipe migration in draft.
- [ ] `field` — **In progress** (imported from shadcn `base-nova`). Fields can shrink in narrow form grids. Field groups use section spacing and labels use the inline gap. Field content and labels use `leading-normal`. Checked rows use the same semantic colors across schemes.
- [ ] `form` (not emitted as a file by shadcn `base-nova --all`)
- [ ] `input` — **In progress** (imported from shadcn `base-nova`, with paired field and action sizes). The preview compares all four sizes with grouped fields and both pickers. Verified standalone and grouped inputs against both pickers at 1× and 2×. Numeric entry uses tabular figures. Editable touch fields have a zoom-safe minimum.
- [ ] `input-group` — **In progress** (imported from shadcn `base-nova`, with composer variant). Inline add-ons share the field inset and leave the text gap to the group. The outer frame matches the adjacent picker corners at each size, including when the input has focus. Numeric inputs use tabular figures and the composer handles leading input spacing. The group owns the disabled frame and keeps invalid focus visible.
- [ ] `input-otp` — **In progress** (imported from shadcn `base-nova`). The expanded layout distributes digits across the available width. Slots share field fill and focus, with a steady caret under reduced motion.
- [ ] `label` — **In progress** (imported from shadcn `base-nova`). Added compact rows, bordered choices and field headings. Row and heading icons follow `--ui-item-icon`. Label variants use `leading-normal`. Headings share the section type role.
- [ ] `native-select` — **In progress** (imported from shadcn `base-nova`, with shared toolbar sizing). The trigger and wrapper stroke use `--ui-picker-radius`. Native padding reserves room for the caret. The wrapper paints the same edge and low shadow as the custom picker. The field owns disabled styling and selection colors.
- [ ] `radio-group` — **In progress** (imported from shadcn `base-nova`). Profile spacing and selection marks are checked separately. Selection transitions respect reduced motion and hit areas adapt to pointer type.
- [ ] `select` — **In progress** (imported from shadcn `base-nova`). The default trigger uses `--ui-picker-radius` with standard sizing and insets. The preview compares all four `SelectTrigger.size` values on Dots, Plain, and Muted surfaces and shows a settings card. Select and standalone Combobox triggers share the picker layout. Scoped lists contain scrolling and fit available width. Typed recipe migration in draft.
- [ ] `slider` — **In progress** (imported from shadcn `base-nova`). Scalar values render one named thumb. Only the dragged thumb scales.
- [ ] `switch` — **In progress** (imported from shadcn `base-nova`). Thumb travel follows logical direction and respects reduced motion.
- [ ] `textarea` — **In progress** (imported from shadcn `base-nova`). Uses the field outline, radius, and text rhythm while retaining multiline sizing. The editor variant grows with content from the standard field minimum, with compact padding and vertical resizing. The shared field recipe owns disabled colors.

### Feedback and status

- [ ] `alert` — **In progress** (imported from shadcn `base-nova`). Descriptions wrap long user input. Short titles balance across lines and links share underline spacing.
- [ ] `empty` — **In progress** (imported from shadcn `base-nova`). Added compact panel empty states. Compact titles and descriptions share text roles and link spacing.
- [ ] `progress` — **In progress** (imported from shadcn `base-nova`). Optional success feedback on completion respects reduced motion. Typed recipe migration in draft.
- [ ] `skeleton` — **In progress** (imported from shadcn `base-nova`). Added a value placeholder and reduced motion support. Typed recipe migration in draft.
- [ ] `sonner` (not included in shadcn `base-nova --all`)
- [ ] `spinner` — **In progress** (imported from shadcn `base-nova`). Respects reduced motion. Typed recipe migration in draft.
- [ ] `toast` — **In progress** (imported from shadcn `base-nova`). Scoped notifications use semantic icons and preserve stack positioning under reduced motion.

### Layout and data display

- [ ] `accordion` — **In progress** (imported from shadcn `base-nova`). Compact questions follow shared row sizing and allow wrapping. The panel animates its own measured height and respects reduced motion.
- [ ] `aspect-ratio` — **In progress** (imported from shadcn `base-nova`) Typed recipe migration in draft.
- [ ] `calendar` — **In progress** (imported from shadcn `base-nova`). Month navigation uses square icon buttons with `--ui-navigation-radius`. Day cells keep their range styling. Day buttons use `leading-normal`. Date ranges use logical edges, tabular figures and one focus indicator.
- [ ] `card` — **In progress** (imported from shadcn `base-nova`). Default card headings scale with `--ui-text`, and the header reserves a separate column for actions when space is tight. Added list, centered and flush layouts, toolbar, metadata, status, metrics and result slots. Default and small cards share their profile inset across sections and nested slots. Section titles, metrics and divider widths follow shared roles.
- [ ] `carousel` — **In progress** (imported from shadcn `base-nova`)
- [ ] `chart` — **In progress** (imported from shadcn `base-nova`). The container owns its keyboard focus ring. Axis labels use tabular figures.
- [ ] `collapsible` — **In progress** (imported from shadcn `base-nova`). Added a section heading and a shared disclosure chevron.
- [ ] `item` — **In progress** (imported from shadcn `base-nova`, with profile-specific row highlights for links, buttons, and rows with controls). Added compact and flush densities, task labels, selectable actions, and timeline entries. Titles and descriptions use `leading-normal`. Action icons share semantic intent colors.
- [ ] `resizable` — **In progress** (imported from shadcn `base-nova`). Panels support sidebar surfaces and handles highlight on focus. The centered divider has a separate 8px hit lane.
- [ ] `scroll-area` — **In progress** (imported from shadcn `base-nova`). Keyboard focus uses one inset outline. Typed recipe migration in draft.
- [ ] `table` — **In progress** (imported from shadcn `base-nova`, shares the Item highlight for hovered and expanded rows). Added flush tables, row headers, value labels and secondary descriptions. Cell dividers follow content stroke roles and horizontal scrolling stays local.

### Navigation

- [ ] `breadcrumb` — **In progress** (imported from shadcn `base-nova`)
- [ ] `menubar` — **In progress** (imported from shadcn `base-nova`, with triggers sized by the toolbar). Popups share the action menu layout. Menubar choices reserve a leading indicator column. Top-level triggers use `--ui-navigation-radius` and the shared control spacing. Small triggers size their icons. Icon-only triggers use `--ui-control-radius` and center the icon in a square matching the control height. Typed recipe migration in draft.
- [ ] `navigation-menu` — **In progress** (imported from shadcn `base-nova`, with equal-height top-level links and triggers). The top row shares the control height and uses `--ui-navigation-radius`. Popup links retain content-based height. Scoped viewport transitions follow Base UI states and reduced motion.
- [ ] `pagination` — **In progress** (imported from shadcn `base-nova`). Previous and Next use the default action insets and become square icon buttons on narrow screens. The ellipsis shares the icon size and row height.
- [ ] `sidebar` — **In progress** (imported from shadcn `base-nova`). Verified `--ui-sidebar-row` and `--ui-sidebar-gap` against consecutive reference links. Hover and selection use separate sidebar roles. The global sidebar shortcut yields to editors that handle the same keystroke. Added a title and compact nested menus. Collapse timing is shared and labels collapse by one sidebar row.
- [ ] `tabs` — **In progress** (imported from shadcn `base-nova`, with toolbar sizing and an issue views preview using sample data and the shared interactive row). Default tabs use `--ui-tab-radius` and standard button sizing. Preview section headers use the profile section height. Added a bordered strip for line tabs. Orientation reaches keyboard navigation. Line tabs use a measured indicator on both axes.

### Overlays and menus

- [ ] `alert-dialog` — **In progress** (imported from shadcn `base-nova`). The scoped popup scrolls within the viewport and shares the title and divider roles.
- [ ] `command` — **In progress** (imported from shadcn `base-nova`). Search uses the shared field height and results follow menu sizing. Inline search supports multi-line results with an icon and description. Result labels and descriptions use `leading-normal` with 2px vertical padding to fit four rows in City picker. The palette constrains its list to the viewport and uses menu padding. Items use the shared menu option recipe and highlight, and headings, separators and shortcuts use the menu label, divider and shortcut recipes. `CommandLabel` is removed: two-line results compose `ItemMedia`, `ItemContent`, `ItemTitle` and `ItemDescription`, which truncate to one line and use the detail row height. Typed recipe migration in draft.
- [ ] `context-menu` — **In progress** (imported from shadcn `base-nova`). Rows, selection marks, dividers, and submenus use the action menu layout. Submenus share the scoped overlay layer and contain vertical scrolling. Typed recipe migration in draft.
- [ ] `dialog` — **In progress** (imported from shadcn `base-nova`). Scoped dialogs scroll within short viewports and reserve logical close-button space.
- [ ] `drawer` — **In progress** (imported from shadcn `base-nova`). Scoped drawers retain swipe positioning under reduced motion.
- [ ] `dropdown-menu` — **In progress** (imported from shadcn `base-nova`). The preview includes a group heading, submenu, and checked option. Verified keyboard and pointer states at 1× and 2×. The trigger uses `--ui-popup-trigger-radius` independently of the popup panel. The portal wrapper owns scope and scroll containment. Typed recipe migration in draft.
- [ ] `hover-card` — **In progress** (imported from shadcn `base-nova`). Scoped previews respect the available width.
- [ ] `popover` — **In progress** (imported from shadcn `base-nova`). The opening button follows `--ui-popup-trigger-radius`. Flush content fits embedded pickers. Scoped content fits available width and balances short titles.
- [ ] `sheet` — **In progress** (imported from shadcn `base-nova`). Added a padded body for reports. Scoped sheets slide from the edge and constrain scrolling on short screens. The anatomy preview uses the shared close button inset formula and shows its positioning reference and offsets.
- [ ] `tooltip` — **In progress** (imported from shadcn `base-nova`). Scoped tooltips warm up after 350ms and skip transitions for instant siblings.

### AI and conversation

- [ ] `attachment` — **In progress** (imported from shadcn `base-nova`). Document media and grouped message corners use shared styling.
- [ ] `bubble` — **In progress** (imported from shadcn `base-nova`, with incoming and outgoing variants). Long unbroken messages wrap within the bubble. Tinted and destructive messages follow local semantic colors.
- [ ] `code-block` — **In progress** (imported from shadcn `base-nova`). Diff additions use success ink and a plus marker. Syntax follows the local scheme.
- [ ] `marker` — **In progress** (imported from shadcn `base-nova`). Separator markers use caption text.
- [ ] `message` — **In progress** (imported from shadcn `base-nova`, with interactive local conversation preview). The composer and message actions retain their own typography and icon sizes. Grouped content joins consecutive bubbles and attachments on the sender’s side.
- [ ] `message-scroller` — **In progress** (imported from shadcn `base-nova`)
- [ ] `questionnaire` — **In progress** (imported from shadcn `base-nova`). Profiles share field and choice roles with a larger mobile touch target. Illustrated choices own their icon, selection and indicator styles. Choice labels and shortcuts use `leading-normal`. Shortcuts use the micro role and text input uses the shared invalid state.
- [ ] `trace` — **In progress** (imported from shadcn `base-nova`). The steps variant aligns duration labels and shares compact sizing across build states.

### Blocks

Each draft in `packages/ui/src/blocks/<id>.tsx` composes shared components for a specific task. The homepage previews them in a responsive grid based on the supplied gallery screenshot. Each `/blocks/<id>` page shows the live block, the full TSX source and links to the components it imports directly. The examples use local state and sample data. Gallery tests exercise all profiles in light and dark modes and check source links, line wrapping, and keyboard focus on return. None are listed in `registry.json` → `items[].name`.

All 16 blocks use shared variants for control sizing, interaction states and typography. The blocks own composition, responsive layout, and content-specific rendering such as the pairing illustration and chart shape. The architecture check flags common styling overrides and fixed numeric gaps in literal block classes. Composition gaps use the shared spacing roles.

- [ ] `workspace-sidebar` — **In progress**. Adapted from the supplied [sidebar screenshot](../packages/ui/src/styles/profiles/chatgpt/spec.md#sources-and-scope) with search across chats and projects, pin controls and independent project disclosures.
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

- [ ] [Foundation guides](../packages/foundation-docs/README.md) — **In progress**. Original profile-independent documentation organized into **Overview** (`/foundation/getting-started`, `/foundation/architecture`, `/foundation/styling`) and **System foundations** (`/foundation/color-and-intent`, `/foundation/typography-and-spacing`, `/foundation/controls-and-geometry`, `/foundation/surfaces-and-overlays`, `/foundation/authoring`). Introduces Profile JSON, the translator, and components, with interactive playgrounds and copyable source backed by typed architecture metadata in `packages/ui/src/lib/foundation-meta.ts`. Studio supplies the grouped sidebar, breadcrumbs, and related links; the package stays portable for another React app. Visual and interaction review pending. No registry item.

- [ ] Component combinations — **In progress**. Original docs recipe based on the [Button preview](../apps/studio/src/components/showcase/foundations.tsx). All 64 component detail pages lead with an interactive **Anatomy** spec inspector featuring numbered part callouts and leader lines, live hover/pin box-model padding and gap redlines, dashed alignment guides, dimension brackets, and real-time CSS property-to-variable trace chains linked to Impact, followed by the live interactive stage and combinations, copyable import bar, section jump navigation, practical real-world use cases with Preview/Code toggles and copyable TSX source, per-export API & props tables with defaults and inherited base types, live profile- and scheme-aware dependent tokens & styling specs linked to Impact and System map, and related blocks/dependencies. The [preview helpers](../apps/studio/src/components/showcase/preview-matrix.tsx) lay out responsive groups and let readers vary one option at a time. Use the stage controls for direction, surface, padding, viewport and remounting. Continuous values such as ratios and spacing use examples. The gallery, block details and component details share the catalog sidebar and header. The shared breadcrumb starts with the home icon and section, followed by the title on detail pages. Component categories appear beside the status. Component navigation retains search, filters and collapsed groups, and highlights the current page. The Impact view keeps its existing compact examples. Visual and interaction review pending. No registry item.

- [ ] [Impact](impact.md) — **In progress**. Original docs workflow at `/impact` and `/impact/<item>`. Reuses the system map index to trace shared styles and foundation helpers to live component examples, blocks and docs surfaces. Each item has its own detail route with a fixed header, upstream and downstream value links, and temporary typed overrides with reset. The color editor uses [react-colorful](https://github.com/omgovich/react-colorful) inside the shared Popover for continuous color and opacity adjustments. Sidebar navigation reuses the loaded index. The local `pnpm impact` command lists paths and compares screenshots. No registry item.

- [ ] [System map](design-systems.md#explore-the-system-map) — **In progress**. Original docs page at `/system-map` linking the component catalog, shared recipes, profile roles, and tokens. Indexes `base.generated.css`, `core.css`, `component-recipes.generated.css`, discovered `profiles/<id>/profile.generated.css` files, Base UI `state.slot` and `state.sidebar` hooks, compound profile selectors, and transitive variant helpers. Indexes layout spacing roles from the shared source and links the selected dependencies to Impact. No registry item.

- [ ] [Toolbar and navbar sizing](design-systems.md#align-controls-in-a-toolbar-or-navbar) — **In progress**. Shared Amenus UI `toolbarVariants` recipe previewed in the catalog header, component navigation, and iteration toolbar. Custom links using `ui-toolbar-item` share button spacing and use navigation corners.

- [ ] Conversation with a composer — **In progress** in the `message` preview. Uses local sample messages and the [conversation reference](../packages/ui/src/styles/profiles/chatgpt/spec.md#sources-and-scope).

- [ ] [Data Table](https://ui.shadcn.com/docs/components/base/data-table) with Table and TanStack Table.
- [ ] [Date Picker](https://ui.shadcn.com/docs/components/base/date-picker) with Calendar and Popover.
- [ ] [Typography](https://ui.shadcn.com/docs/typeset) for headings, body text, and prose.
