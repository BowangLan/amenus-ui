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

- [ ] Amenus Core (`amenus-core`) — **In progress**. Listed in `registry.json` → `items[].name` as `amenus-core`. Distributes `packages/ui/src/lib/utils.ts`, `packages/ui/src/system/recipes/hooks.ts`, the neutral `base.generated.css` contract translated from the standalone JSON profile, `core.css`, `component-recipes.generated.css`, `globals.css`, `profiles.generated.css`, and profile stylesheets compiled from each `profile.json`. The default field fill mixes 30% `--input` with 70% transparent. Profiles can opt into opaque fields. Nested schemes, scoped recipes, semantic intent ramps and easing roles now share contract checks. Single-row control text uses `leading-normal` across profiles, including nested labels and badge text. Components with two or more stacked text rows, such as a title over a description, may and should set a tighter leading so the rows read as one unit. The shared compact row recipe uses `--ui-menu-row` and a coarse-pointer minimum for items, labels, trace steps and accordion triggers. The [layout spacing scale](design-systems.md#layout-spacing) adapts the [shadcn Create](https://ui.shadcn.com/docs/changelog/2025-12-shadcn-create) Nova and Maia approach to profile roles. Shared layouts, forms, overlays, rows, conversation components and blocks consume the scale. Clean consumer install verification pending.
- [ ] Status Badge (`status-badge`) is previewed in the docs and listed in `registry.json` → `items[].name` as `status-badge` (with `registryDependencies: ["amenus-core"]`). Typed recipe migration is complete. The recipe owns semantic colors, dot styling, and table-cell density; Core ships the generated component stylesheet. Reverify a clean registry install before release. It uses compact padding inside table cells. Its install was verified in a clean consumer prior to the `amenus-core` dependency update. Success and warning share intent tints with other controls.

## shadcn baseline

The checklist uses the general-purpose items with `items[].type` set to `registry:ui` in the [Base Nova registry](https://ui.shadcn.com/r/styles/base-nova/registry.json). The preset is set in `packages/ui/components.json` → `style`.

## Design system profiles

The [JSON migration preview](json-profile-migration-status.md) documents the installed, standalone JSON profiles.

Each draft links to its own specification, including the original sources, design decisions, measurements and remaining gaps. The catalog and System map use the profile packages in `packages/ui/src/styles/profiles/<id>/`. The registry build includes their styles in `amenus-core`. Profiles have no separate registry items. See the [design system guide](design-systems.md), [specification guide](profile-spec.md) and [cloning workflow](profile-cloning.md).

- [ ] [Vercel](../packages/ui/src/styles/profiles/vercel/spec.md) — **In progress**. Adapted from public Geist buttons, fields and menu triggers. Dark dashboard surfaces measured from a saved projects overview on 2026-12-20; the light scheme is recovered from its tokens.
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
- [ ] [T3 Code](../packages/ui/src/styles/profiles/t3code/spec.md) — **In progress**. Tokens and control geometry recovered from the [T3 Code source](https://github.com/pingdotgg/t3code); not yet reviewed in a browser.

## Studio recreations

Interactive page studies use the installed Amenus component library with local
demo content. They are not standalone registry items.

- [ ] YouTube home feed — Studio draft. Reference: [YouTube home](https://www.youtube.com/). Browse, search, and preview a fixture video.
- [ ] YouTube watch page — Studio draft. Reference: [YouTube watch page](https://www.youtube.com/watch?v=aqz-KE-bpKQ), [desktop watch screenshot](https://9to5google.com/2025/10/15/what-do-you-think-of-youtubes-new-video-player-redesign-poll/), and [YouTube Up next](https://services.google.com/fh/files/misc/how-youtube-recommends-videos.pdf). Full-width shell, player and metadata beside related videos, mobile stacked layout, and silent local demo playback.
- [ ] Linear issues workspace — Studio draft. Reference: [Linear issue views](https://linear.app/docs/issue-views). Browse grouped issues and open a local detail view.
  - Keep the Linear recreation a consumer of the shared library and Linear profile. Compose layout with standard utilities; do not add recreation stylesheets, inline styles, or selectors that override component internals.
  - Exposed gaps: `CommandItem` has a trailing selection check, not a leading checkbox with hover reveal; `SidebarMenuSubButton` does not use the same full-width hit area as top-level buttons; Linear's label/status colors and compact issue-row sizing are not exposed through shared, profile-driven components. Leave these visible until they can be addressed in the library or profile.
- [ ] Classic transfer monitor — **In progress**. Studio study at `/recreations/classic` from the user-provided BoltTorrent comparison (`1095.png`). Filter, sort and manage a demo queue with a resizable inspector.
- [ ] Tablo transfer dashboard — **In progress**. Studio study at `/recreations/tablo` from the same BoltTorrent reference. Explore local throughput samples, search transfers and switch between queue and stats. Both studies default to neutral dark and use in-memory fixtures. No files or network transfers are started.

## Components

### Foundations

- [ ] `avatar` — **In progress** (imported from shadcn `base-nova`). Sizes and fallback initials follow the profile scale. Added indexed fallback colors, presence, and profile controls. Large online indicators scale with the avatar. Indexed initials use dedicated tints and wrap negative indices.
- [ ] `badge` — **In progress** (imported from shadcn `base-nova`). Verified height, spacing, and corners. Counts use tabular figures. Soft success, warning, and danger badges use the matching intent border.
- [ ] `button` — **In progress** (imported from shadcn `base-nova`, with shared size, emphasis, intent, and icon-only variants). Commands use `--ui-action-radius`. Soft success, warning, and danger buttons use the matching intent border. Soft danger buttons, including `destructive`, have no shadow. Neutral labeled buttons use 6px horizontal padding, a 4px gap, 12px text and 12px icons at `xs` (20px high), and 8px padding, a 5px gap, 13px text and 14px icons at `sm` (24px high). The preview shows text, icon with text, and icon-only buttons for every variant and control size, plus the small outline “Copy palette” example from Palette browser. It compares both `Button.radiusRole` choices with identical height, inset, and emphasis. PickerButton uses the entry field surface for popover-backed values. Added inline actions and swatches with contrast derived from the hex color. Disabled surfaces and inline focus widths follow shared roles. Explicit inline icon markers use size-specific insets. Loading remains a separate API task.
- [ ] `button-group` — **In progress** (imported from shadcn `base-nova`, with single dividers for horizontal and vertical groups and mirrored corners in RTL). The export preview checks `--ui-button-group-radius`, padding, and shared edges in both writing directions.
- [ ] `direction` — **In progress** (imported from shadcn `base-nova`)
- [ ] `kbd` — **In progress** (imported from shadcn `base-nova`). Keyboard hints hide on coarse pointers. Shortcut text uses the micro type role.
- [ ] `separator` — **In progress** (imported from shadcn `base-nova`). Both axes follow content stroke color and width.
- [ ] `toggle` — **In progress** (imported from shadcn `base-nova`). Default and outline toggles use `--ui-toggle-radius` with the standard control insets. Pressed outline toggles draw a single stroke. Favorite and star variants own pressed colors and icon fills.
- [ ] `toggle-group` — **In progress** (imported from shadcn `base-nova`). The joined time range preview uses the same logical edges as ButtonGroup and preserves the default label padding.

### Forms and inputs

- [ ] `checkbox` — **In progress** (imported from shadcn `base-nova`). Mixed selection shows a minus on the selected surface. Coarse pointers get extra hit space.
- [ ] `combobox` — **In progress** (imported from shadcn `base-nova`). The preview includes inline search and search in a popup. Verified the picker radius on the value trigger and the field radius on both inline and focused popup search. Scoped search popups use the field fill and chips keep invalid focus visible.
- [ ] `field` — **In progress** (imported from shadcn `base-nova`). Fields can shrink in narrow form grids. Field groups use section spacing and labels use the inline gap. Field content and labels use `leading-normal`. Checked rows use the same semantic colors across schemes.
- [ ] `form` (not emitted as a file by shadcn `base-nova --all`)
- [ ] `input` — **In progress** (imported from shadcn `base-nova`, with paired field and action sizes). The preview compares all four sizes with grouped fields and both pickers. Verified standalone and grouped inputs against both pickers at 1× and 2×. Numeric entry uses tabular figures. Editable touch fields have a zoom-safe minimum.
- [ ] `input-group` — **In progress** (imported from shadcn `base-nova`, with composer variant). Inline add-ons share the field inset and leave the text gap to the group. The outer frame matches the adjacent picker corners at each size, including when the input has focus. Numeric inputs use tabular figures and the composer handles leading input spacing. The group owns the disabled frame and keeps invalid focus visible. A textarea directly inside a composer gets 8px inline padding so a stacked prompt lines up with its toolbar icons.
- [ ] `input-otp` — **In progress** (imported from shadcn `base-nova`). The expanded layout distributes digits across the available width. Slots share field fill and focus, with a steady caret under reduced motion.
- [ ] `label` — **In progress** (imported from shadcn `base-nova`). Added compact rows, bordered choices and field headings. Row and heading icons follow `--ui-item-icon`. Label variants use `leading-normal`. Headings share the section type role.
- [ ] `native-select` — **In progress** (imported from shadcn `base-nova`, with shared toolbar sizing). The trigger and wrapper stroke use `--ui-picker-radius`. Native padding reserves room for the caret. The wrapper paints the same edge and low shadow as the custom picker. The field owns disabled styling and selection colors.
- [ ] `radio-group` — **In progress** (imported from shadcn `base-nova`). Profile spacing and selection marks are checked separately. Selection transitions respect reduced motion and hit areas adapt to pointer type.
- [ ] `select` — **In progress** (imported from shadcn `base-nova`). The default trigger uses `--ui-picker-radius` with standard sizing and insets. The preview compares all four `SelectTrigger.size` values on Dots, Plain, and Muted surfaces and shows a settings card. Select and standalone Combobox triggers share the picker layout. Scoped lists contain scrolling and fit available width.
- [ ] `slider` — **In progress** (imported from shadcn `base-nova`). Scalar values render one named thumb. Only the dragged thumb scales.
- [ ] `switch` — **In progress** (imported from shadcn `base-nova`). Thumb travel follows logical direction and respects reduced motion.
- [ ] `textarea` — **In progress** (imported from shadcn `base-nova`). Uses the field outline, radius, and text rhythm while retaining multiline sizing. The editor variant grows with content from the standard field minimum, with compact padding and vertical resizing. The shared field recipe owns disabled colors.

### Feedback and status

- [ ] `alert` — **In progress** (imported from shadcn `base-nova`). Descriptions wrap long user input. Short titles balance across lines and links share underline spacing.
- [ ] `empty` — **In progress** (imported from shadcn `base-nova`). Added compact panel empty states. Compact titles and descriptions share text roles and link spacing.
- [ ] `progress` — **In progress** (imported from shadcn `base-nova`). Optional success feedback on completion respects reduced motion. The BoltTorrent monitor uses `inset` for a centered percentage in a table cell.
- [ ] `segment-map` — **In progress**. Adapted from the piece availability and queue displays in BoltTorrent (`1095.png`, user reference). Discrete, intensity and spaced variants take ordered values from 0 to 1 and an accessible summary.
- [ ] `skeleton` — **In progress** (imported from shadcn `base-nova`). Added a value placeholder and reduced motion support.
- [ ] `sonner` (not included in shadcn `base-nova --all`)
- [ ] `spinner` — **In progress** (imported from shadcn `base-nova`). Respects reduced motion.
- [ ] `toast` — **In progress** (imported from shadcn `base-nova`). Scoped notifications use semantic icons and preserve stack positioning under reduced motion.

### Layout and data display

- [ ] `accordion` — **In progress** (imported from shadcn `base-nova`). Compact questions follow shared row sizing and allow wrapping. The panel animates its own measured height and respects reduced motion.
- [ ] `aspect-ratio` — **In progress** (imported from shadcn `base-nova`)
- [ ] `calendar` — **In progress** (imported from shadcn `base-nova`). Month navigation uses square icon buttons with `--ui-navigation-radius`. Day cells keep their range styling. Day buttons use `leading-normal`. Date ranges use logical edges, tabular figures and one focus indicator.
- [ ] `card` — **In progress** (imported from shadcn `base-nova`). Default card headings scale with `--ui-text`, and the header reserves a separate column for actions when space is tight. Added list, centered and flush layouts, toolbar, metadata, status, metrics and result slots. Default and small cards share their profile inset across sections and nested slots. Section titles, metrics and divider widths follow shared roles.
- [ ] `carousel` — **In progress** (imported from shadcn `base-nova`)
- [ ] `chart` — **In progress** (imported from shadcn `base-nova`). The container owns its keyboard focus ring. Axis labels use tabular figures.
- [ ] `collapsible` — **In progress** (imported from shadcn `base-nova`). Added a section heading and a shared disclosure chevron.
- [ ] `item` — **In progress** (imported from shadcn `base-nova`, with profile-specific row highlights for links, buttons, and rows with controls). Added compact and flush densities, task labels, selectable actions, and timeline entries. Titles and descriptions use `leading-normal`. Action icons share semantic intent colors. `ItemIndicator` puts an unread dot in the leading gutter, `ItemQuote` shows a quoted reference with a leading bar, and `ItemMention` highlights an @mention.
- [ ] `resizable` — **In progress** (imported from shadcn `base-nova`). Panels support sidebar surfaces and handles highlight on focus. The centered divider has a separate 8px hit lane.
- [ ] `scroll-area` — **In progress** (imported from shadcn `base-nova`). Keyboard focus uses one inset outline.
- [ ] `table` — **In progress** (imported from shadcn `base-nova`, shares the Item highlight for hovered and expanded rows). Added flush tables, row headers, value labels and secondary descriptions. Cell dividers follow content stroke roles and horizontal scrolling stays local. Optional compact rows and sticky headers keep monitor columns visible in a height-constrained scroll area (BoltTorrent reference).

### Navigation

- [ ] `breadcrumb` — **In progress** (imported from shadcn `base-nova`)
- [ ] `menubar` — **In progress** (imported from shadcn `base-nova`, with triggers sized by the toolbar). Popups share the action menu layout. Menubar choices reserve a leading indicator column. Top-level triggers use `--ui-navigation-radius` and the shared control spacing. Small triggers size their icons. Icon-only triggers use `--ui-control-radius` and center the icon in a square matching the control height.
- [ ] `navigation-menu` — **In progress** (imported from shadcn `base-nova`, with equal-height top-level links and triggers). The top row shares the control height and uses `--ui-navigation-radius`. Popup links retain content-based height. Scoped viewport transitions follow Base UI states and reduced motion.
- [ ] `pagination` — **In progress** (imported from shadcn `base-nova`). Previous and Next use the default action insets and become square icon buttons on narrow screens. The ellipsis shares the icon size and row height.
- [ ] `sidebar` — **In progress** (imported from shadcn `base-nova`). Verified `--ui-sidebar-row` and `--ui-sidebar-gap` against consecutive reference links. Hover and selection use separate sidebar roles. The global sidebar shortcut yields to editors that handle the same keystroke. Added a title and compact nested menus. Collapse timing is shared and labels collapse by one sidebar row. `SidebarHeader variant="toolbar"` matches `--ui-toolbar-height`. Static sidebars accept `variant="floating"`, and `SidebarTile` gives a row a colored mark from the primary or chart tones.
- [ ] `tabs` — **In progress** (imported from shadcn `base-nova`, with toolbar sizing and an issue views preview using sample data and the shared interactive row). Default tabs use `--ui-tab-radius` and standard button sizing. Preview section headers use the profile section height. Added a bordered strip for line tabs. Orientation reaches keyboard navigation. Line tabs use a measured indicator on both axes. Added a `flush` list variant: line tabs whose triggers drop inline padding and hover fills and are separated by `--ui-space-group`, so the indicator spans exactly the label.

### Overlays and menus

- [ ] `alert-dialog` — **In progress** (imported from shadcn `base-nova`). The scoped popup scrolls within the viewport and shares the title and divider roles.
- [ ] `command` — **In progress** (imported from shadcn `base-nova`). Search uses the menu row height plus 4px locally, without changing standalone InputGroup sizing. Inline search supports multi-line results with an icon and description. Result labels and descriptions use `leading-normal` with 2px vertical padding to fit four rows in City picker. The palette constrains its list to the viewport and uses menu padding. Items use the shared menu option recipe and highlight, and headings, separators and shortcuts use the menu label, divider and shortcut recipes. `CommandLabel` is removed: two-line results compose `ItemMedia`, `ItemContent`, `ItemTitle` and `ItemDescription`, which truncate to one line and use the detail row height.
- [ ] `context-menu` — **In progress** (imported from shadcn `base-nova`). Rows, selection marks, dividers, and submenus use the action menu layout. Submenus share the scoped overlay layer and contain vertical scrolling.
- [ ] `dialog` — **In progress** (imported from shadcn `base-nova`). Scoped dialogs scroll within short viewports and reserve logical close-button space.
- [ ] `drawer` — **In progress** (imported from shadcn `base-nova`). Scoped drawers retain swipe positioning under reduced motion.
- [ ] `dropdown-menu` — **In progress** (imported from shadcn `base-nova`). The preview includes a group heading, submenu, and checked option. Verified keyboard and pointer states at 1× and 2×. The trigger uses `--ui-popup-trigger-radius` independently of the popup panel. The portal wrapper owns scope and scroll containment. Rows with an item description get 6px block padding in the states layer and no gap between title and description; command items share the rule.
- [ ] `hover-card` — **In progress** (imported from shadcn `base-nova`). Scoped previews respect the available width.
- [ ] `popover` — **In progress** (imported from shadcn `base-nova`). The opening button follows `--ui-popup-trigger-radius`. Flush content fits embedded pickers. Scoped content fits available width and balances short titles.
- [ ] `sheet` — **In progress** (imported from shadcn `base-nova`). Added a padded body for reports. Scoped sheets slide from the edge and constrain scrolling on short screens. The anatomy preview uses the shared close button inset formula and shows its positioning reference and offsets.
- [ ] `tooltip` — **In progress** (imported from shadcn `base-nova`). Scoped tooltips warm up after 350ms and skip transitions for instant siblings.

### AI and conversation

- [ ] `attachment` — **In progress** (imported from shadcn `base-nova`, redesigned as a chip). A one-line file chip on the badge recipe (`badgeVariants`, `outline` by default): a muted leading icon or `Spinner`, a truncating `AttachmentTitle` and optional `AttachmentAction` buttons. `intent="danger"` marks a failed file. Media tiles, descriptions, sizes and the vertical layout were removed. Grouped message corners still join attachments.
- [ ] `bubble` — **In progress** (imported from shadcn `base-nova`, with incoming and outgoing variants). Long unbroken messages wrap within the bubble. Tinted and destructive messages follow local semantic colors. Incoming bubbles fill with `--ui-message-incoming` (`components.conversation.incoming`), and `check:profiles` fails any profile whose incoming or outgoing fill blends into the card (below 1.08:1).
- [ ] `code-block` — **In progress** (imported from shadcn `base-nova`). Diff additions use success ink and a plus marker. Syntax follows the local scheme.
- [ ] `marker` — **In progress** (imported from shadcn `base-nova`). Separator markers use caption text.
- [ ] `message` — **In progress** (imported from shadcn `base-nova`, with interactive local conversation preview). The composer and message actions retain their own typography and icon sizes. Grouped content joins consecutive bubbles and attachments on the sender’s side.
- [ ] `message-scroller` — **In progress** (imported from shadcn `base-nova`)
- [ ] `questionnaire` — **In progress** (imported from shadcn `base-nova`). Profiles share field and choice roles with a larger mobile touch target. Illustrated choices own their icon, selection and indicator styles. Choice labels and shortcuts use `leading-normal`. Shortcuts use the micro role and text input uses the shared invalid state.
- [ ] `trace` — **In progress** (imported from shadcn `base-nova`). The steps variant aligns duration labels and shares compact sizing across build states.

### Blocks

Each draft in `packages/ui/src/blocks/<id>/` composes shared components for a specific task, with one file per variant (`default.tsx` when there is only one). The home page and the Playground’s default preview use the same [block groups](../apps/studio/src/components/showcase/block-groups.ts). Horizontal groups show equal-height preview frames and accept an optional CSS `width` such as `"32rem"` (default `24rem`, capped at the available width and `85vw`). Use the group’s `blockWidths` map to override that width by block ID, including room for the frame padding. Vertical groups stack full-width previews. Each `/blocks/<id>` page shows one card per variant, combining its live preview in every profile with its full TSX source, and links to the components its variants import directly. Each variant lays out its profile previews using the parent group’s direction and width settings. The examples use local state and sample data. Gallery tests exercise all profiles in light and dark modes and check source links, line wrapping, and keyboard focus on return. None are listed in `registry.json` → `items[].name`.

Add a block at `packages/ui/src/blocks/<id>/default.tsx`, assign it to one group in `block-groups.ts`, and list it here.

The transfer variants below use the user-provided BoltTorrent Classic and Tablo screenshot (`1095.png`). Each can run alone or share the demo queue through `TransferProvider` in a Studio recreation.

- [ ] `app-header` — **In progress**. Tablo `tabbed` with counted navigation, a command palette and connection status. Window controls are decorative and disabled.
- [ ] `toolbar` — **In progress**. Existing `default` breadcrumb, search and actions. Classic `action-bar` adds queue commands, filtering, rates and inspector controls.
- [ ] `status-bar` — **In progress**. Classic `default` session, network, rate and disk metrics and Tablo `compact` transfer summary.
- [ ] `transfer-list` — **In progress**. Tablo `default` with counted filters, category picker, search, ordering, progress and selected-row actions.
- [ ] `detail-inspector` — **In progress**. Classic `docked` tabs, completion and availability maps and metadata. Tablo `card` with summary metrics. Both open an expanded view.
- [ ] `sidebar` — **In progress**. Classic `filters` adds counted status, category and tracker groups with a throughput chart. One `default` variant: a static (`collapsible="none"`) app sidebar on the same floating card and height as the `floating` variant, with a workspace header, a Workspace group with an active item and an inbox badge, an expandable Projects group with sub-pages and an add action, and a Settings footer. A `floating` variant shows a workspace console on a floating card: a switcher with header actions, Home and Ask tabs, counted navigation, colored space tiles with a live status, help links and an account row. Composes `sidebar`, `avatar`, `badge`, `button`, `status-badge` and `tabs`.
- [ ] `menu-bar` — **In progress**. Classic `transfers` adds a branded title bar and selection-aware queue commands. One `default` variant: a full-width desktop app menu bar with an app menu followed by File, Edit, View, Window and Help. Items show keyboard shortcuts; File opens an Open Recent submenu, Edit has a disabled Redo, and View toggles Show Sidebar and Show Word Count and picks a sort order. A search button and a clock sit at the end. Local state only. Composes `menubar` and `button`.
- [ ] `agent-composer` — **In progress**. One `default` variant: a prompt composer for LLM chats built on a stacked composer `input-group` (`variant="composer"` laid out as a column) with a growing textarea, so its buttons follow the profile's composer button styles like `chat`. The frame maps `--ui-composer-radius` to the card radius (`--ui-panel-radius`). Attached files, folders and images show as removable context chips above the prompt. An Add context menu uploads files, adds a folder through the folder picker, inserts an `@` mention and clears the context. A model menu lists Hosted and Local models with descriptions, then Low, Medium and High reasoning rows that disable for models without reasoning, so all three pickers share the `dropdown-menu` pattern. An access menu picks Read only, Ask first or Full access, each with a description. Below the composer, a searchable branch menu switches the git branch next to a send shortcut hint. Toolbar buttons use the default control size, like the `chat` composer. The effort suffix hides below a 28rem container, and the access label and hint below 24rem. Enter sends and Shift+Enter adds a line. Local state and sample data only. Composes `input-group`, `attachment`, `dropdown-menu`, `item`, `kbd` and `button`.
- [ ] `booking` — **In progress**. One `default` variant: a demo booking card with a calendar that disables past days and weekends, a vertical list of time slots with taken slots disabled, and a confirm action. The only local state is the selected day; a fixed sample date keeps the month stable. Composes `calendar`, `toggle-group`, `card`, `label` and `button`.
- [ ] `chat` — **In progress**. One `default` variant: a team conversation card with member avatars and call actions, a day marker, grouped incoming bubbles with a document attachment, outgoing bubbles with a read receipt, and a composer with attach and send buttons. Static sample messages. Composes `message`, `bubble`, `attachment`, `marker`, `avatar`, `input-group`, `card` and `button`.
- [ ] `data-table` — **In progress**. Classic `monitor` adds sortable columns, selection, sticky headers and in-cell percentages. One `default` variant: a customers table in a card with search, filter and export, row selection checkboxes with an indeterminate header, avatar and email cells, status badges, right-aligned numeric values, row actions and a pagination footer. Static sample rows. Composes `table`, `checkbox`, `avatar`, `status-badge`, `input-group`, `pagination`, `card` and `button`.
- [ ] `file-upload` — **In progress**. One `default` variant: a dropzone built from a compact empty state, followed by a row of uploaded, uploading (spinner) and failed (danger) attachment chips, each with its own actions, and a status footer. Static sample files. Composes `empty`, `attachment`, `spinner`, `card` and `button`.
- [ ] `notifications` — **In progress**. One `default` variant: a notifications card with an icon-only filter button whose dropdown pairs a single-select Status group (Unread & read, Unread, Archived, All workspace updates) with a multi-select Type group (Access, Discussions, Mentions, Automations & runs, Updates, Workspace). Rows span the card with full-width separators and the header's inset. Each row has an unread dot, a bold actor with its action and time, a muted location, an optional quoted page, a message with a highlighted @mention, and a Reply button or Accept and Decline on an invite. An empty state shows when nothing matches. Composes `dropdown-menu`, `item`, `avatar`, `empty`, `card` and `button`.
- [ ] `pricing` — **In progress**. One `default` variant: a billing period toggle above three plan cards with price metrics, feature lists, a Popular badge and full-width actions, in a container-query grid. Composes `card`, `badge`, `toggle-group` and `button`.
- [ ] `settings-card` — **In progress**. One `default` variant: a workspace settings form that shows one of each field type: text input, prefixed input group, textarea, Select, NativeSelect, a radio group of choice labels, checkboxes, a switch with a description, a slider and a toggle group, with Reset and Save actions in the footer. Uncontrolled defaults only. Composes `field`, `input`, `input-group`, `textarea`, `select`, `native-select`, `radio-group`, `checkbox`, `switch`, `slider`, `toggle-group`, `card` and `button`.
- [ ] `sign-in` — **In progress**. One `default` variant: a centered sign-in card with a full-width form, SSO and email-link buttons, an "or" separator, email and password fields, a forgot-password link, a remember-me checkbox and a sign-up link in the footer. Composes `card`, `field`, `input`, `checkbox` and `button`.
- [ ] `stats` — **In progress**. Tablo `live` combines a selectable throughput history with current rates, peer counts and queue capacity. One `default` variant: four KPI cards with trend badges and a comparison note, plus a plan usage card with three progress bars, in a container-query grid. Composes `card`, `badge` and `progress`.
- [ ] `team-members` — **In progress**. One `default` variant: an invite form with an email field and role picker, a member list with avatars, per-member role pickers, an Owner badge and a pending invite, and a copy-link footer action. Composes `item`, `avatar`, `badge`, `status-badge`, `select`, `input-group`, `card` and `button`.

### Constrained JSX patterns

Reusable pattern implementations in `packages/ui/src/patterns/` paired with documented [pattern guides](patterns/README.md), typed recipes in `packages/ui/src/system/recipes/`, and static verification via `pnpm check:compositions`.

- [ ] `collection` — **In progress**. Constrained JSX collection management patterns (`CollectionView`, `CollectionHeader`, `CollectionToolbar`, `CollectionNarrowing`, `CollectionSort`, `CollectionSelection`, `CollectionPresentation`, `CollectionField`, `CollectionEmpty`, `CollectionDetail`, `CollectionPagination`, `RowActions`, `CollectionRow`, `RowTitle`, `RowMeta`) and `useCollectionBindings` covering all seven documented collection design problems. Composes `table`, `item`, `card`, `collapsible`, `tabs`, `input-group`, `select`, `dropdown-menu`, `context-menu`, `checkbox`, `badge`, `status-badge`, `avatar`, `progress`, `sheet`, `alert-dialog`, `empty`, `kbd`, `separator`, and `button`.
- [ ] `detail-page` — **In progress**. Page-level constrained JSX detail pattern (`DetailPage`, `DetailHeader`, `DetailProperties`, `DetailSection`, `DetailAside`, `DetailTabs`, `DetailSteps`) implementing `page.detail` (`basic`, `two-column`, `tabbed`, `stepped`) and child `detail.section-separation` (`dividers`, `cards`), standalone or hosted inside `CollectionDetail presentation="detail-view"`. Composes `card`, `tabs`, `badge`, `status-badge`, `separator`, `empty`, `alert-dialog`, and `button`.
- [ ] `tree` — **In progress**. Hierarchical constrained JSX tree pattern (`TreeView`, `TreeHeader`, `TreeToolbar`) implementing `hierarchy.tree` (`outline`, `tree-table`, `checkable`) with data-shape eligibility (`dataShape: "hierarchical"` + recursive `TreeNode[]`), WAI-ARIA keyboard navigation, ancestor-preserving filtering, and tri-state cascading checkboxes. Composes `card`, `table`, `checkbox`, `badge`, `status-badge`, `input-group`, `spinner`, `empty`, `alert-dialog`, and `button`.
