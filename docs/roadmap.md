# Amenus UI component roadmap

## From upstream to release

1. **Import.** Start with shadcn or another source. For shadcn, run `pnpm exec shadcn add <component> --cwd apps/web` from the workspace root. Keep the component in `packages/ui/src/components/`. Record its source beside the roadmap entry and preserve any required attribution.
2. **Adapt.** Customize the component for Amenus UI and preview it in `apps/web`. Leave the checkbox open while you iterate and annotate the entry as **In progress**. Check the relevant [reference measurements](design-systems.md#verify-a-match) and run `pnpm test:systems` when changing geometry or interaction states.
3. **Prepare for release.** Once you're satisfied with the component, add its distribution entry to `registry.json` → `items`. Run `pnpm check` and `pnpm build`. Verify the registry item installs into a separate shadcn project, then check it off as **Ready to publish**. For a docs recipe, verify the preview and usage example.
4. **Publish.** When the item is released, mark it **Published** and add a link to its public install URL or release.

A draft pushed to the public GitHub repository is visible as source code. The entry in `registry.json` → `items` controls whether it is offered as a registry install.

## Existing starter

- [x] Status Badge (`status-badge`) is previewed in the docs and listed in `registry.json` → `items[].name` as `status-badge`. Its install was verified in a clean consumer.

## shadcn baseline

The checklist uses the general-purpose items with `items[].type` set to `registry:ui` in the [Base Nova registry](https://ui.shadcn.com/r/styles/base-nova/registry.json). The preset is set in `packages/ui/components.json` → `style`.

The [design system profiles](design-systems.md) share component roles, variants, and state treatments. The Linear adaptation uses the supplied _Issues › Assigned.mhtml_ archive. The theme uses saved HTML properties for dark surfaces, the startup CSS for light and raised surfaces, and the archived stylesheets for typography and control sizes. The row highlight comes from the saved row's `--row-highlighted-bg`. The light equivalent, panel shadow, and density-dependent strokes come from the theme generator referenced by the archive. Unresolved runtime colors and controls absent from the capture are approximations. The docs catalog previews the sidebar, toolbar, and grouped rows together. The ChatGPT profile uses the supplied _Evaluate Personal Website.mhtml_ archive, saved with `html[data-appearance-preset="codex"][data-theme="dark"]`, including the light palette in its stylesheets. The same limits apply to controls and states absent from this capture. All adaptations remain drafts.

### Foundations

- [ ] `avatar` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles). Sizes and fallback initials follow the profile scale.
- [ ] `badge` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles). Verified height, spacing, and corners in both profiles.
- [ ] `button` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles with shared size, emphasis, intent, and icon-only variants). Default text buttons share the control height, corner radius, padding, and gap with both pickers, including inside toolbars.
- [ ] `button-group` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles with single dividers for horizontal and vertical groups and mirrored corners in RTL)
- [ ] `direction` — **In progress** (imported from shadcn `base-nova`)
- [ ] `kbd` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles)
- [ ] `separator` — **In progress** (imported from shadcn `base-nova`)
- [ ] `toggle` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles). Default and outline toggles share the standard button insets and corners.
- [ ] `toggle-group` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles). Spaced toggles follow the default control geometry. Joined toggles retain shared edges.

### Forms and inputs

- [ ] `checkbox` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles). Verified the profile sizes and corner radii.
- [ ] `combobox` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles). The default input uses the shared single-line control geometry and options reserve a selection column.
- [ ] `field` — **In progress** (imported from shadcn `base-nova`, adapted to Linear)
- [ ] `form` (not emitted as a file by shadcn `base-nova --all`)
- [ ] `input` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles with paired field and action sizes). The preview compares all four sizes with grouped fields and both pickers. Default inputs share button geometry, including the Linear search pill from _GeoSpatios › Documents.mhtml_.
- [ ] `input-group` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles with composer variant). Inline add-ons share the field inset and leave the text gap to the group. Default inline groups use the same corners and outer padding as standalone inputs.
- [ ] `input-otp` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles)
- [ ] `label` — **In progress** (imported from shadcn `base-nova`)
- [ ] `native-select` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles with shared toolbar sizing). The default trigger shares button geometry and reserves room for its caret. The wrapper paints the same Linear edge and low shadow as the custom picker.
- [ ] `radio-group` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles). Profile spacing and selection marks are checked separately.
- [ ] `select` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles). The default trigger uses button sizing, insets, and corners. The preview compares all four `SelectTrigger.size` values on Dots, Plain, and Muted surfaces and shows a settings card. Linear’s `lg` trigger follows `general.displayNames-control` in _GeoSpatios › Documents.mhtml_. Checked the 30px height, margins, caret, background, and hover edge at 1× and 2×.
- [ ] `slider` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles)
- [ ] `switch` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles)
- [ ] `textarea` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles). Uses the field outline and text rhythm while retaining multiline sizing.

### Feedback and status

- [ ] `alert` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles)
- [ ] `empty` — **In progress** (imported from shadcn `base-nova`, adapted to Linear)
- [ ] `progress` — **In progress** (imported from shadcn `base-nova`, adapted to Linear)
- [ ] `skeleton` — **In progress** (imported from shadcn `base-nova`)
- [ ] `sonner` (not included in shadcn `base-nova --all`)
- [ ] `spinner` — **In progress** (imported from shadcn `base-nova`)
- [ ] `toast` — **In progress** (imported from shadcn `base-nova`, adapted to Linear)

### Layout and data display

- [ ] `accordion` — **In progress** (imported from shadcn `base-nova`, adapted to Linear)
- [ ] `aspect-ratio` — **In progress** (imported from shadcn `base-nova`)
- [ ] `calendar` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles)
- [ ] `card` — **In progress** (imported from shadcn `base-nova`, adapted to Linear). The settings section in _GeoSpatios › Documents.mhtml_ supplies the raised surface and inset outline. Card and Select share `--shadow-low`.
- [ ] `carousel` — **In progress** (imported from shadcn `base-nova`)
- [ ] `chart` — **In progress** (imported from shadcn `base-nova`, adapted to Linear)
- [ ] `collapsible` — **In progress** (imported from shadcn `base-nova`)
- [ ] `item` — **In progress** (imported from shadcn `base-nova`, with profile-specific row highlights for links, buttons, and rows with controls using Linear's saved `--row-highlighted-bg`)
- [ ] `resizable` — **In progress** (imported from shadcn `base-nova`)
- [ ] `scroll-area` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles)
- [ ] `table` — **In progress** (imported from shadcn `base-nova`, shares the Item highlight for hovered and expanded rows in both profiles)

### Navigation

- [ ] `breadcrumb` — **In progress** (imported from shadcn `base-nova`, adapted to Linear)
- [ ] `menubar` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles with triggers sized by the toolbar). Popups share the action menu layout. Menubar choices reserve a leading indicator column.
- [ ] `navigation-menu` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles with equal-height top-level links and triggers)
- [ ] `pagination` — **In progress** (imported from shadcn `base-nova`). The ellipsis follows the default page action height.
- [ ] `sidebar` — **In progress** (imported from shadcn `base-nova`, with ChatGPT icons calibrated against the supplied screenshot, Linear menu labels and icons using the sidebar theme’s `labelMuted` at rest, and inset edges using `bgBorderFaintThin`, `thinPixel`, and `shadowLow`). Verified `--ui-sidebar-row` and `--ui-sidebar-gap` against consecutive ChatGPT project and chat rows and Linear desktop links at 1× and 2×. Hover and selection use separate sidebar roles.
- [ ] `tabs` — **In progress** (imported from shadcn `base-nova`, adapted to both profiles with toolbar sizing and an issue views preview using sample data and the shared interactive row). Default tabs share button geometry. Preview section headers use the profile section height.

### Overlays and menus

- [ ] `alert-dialog` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles)
- [ ] `command` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles). Search uses the shared field height and results follow menu sizing.
- [ ] `context-menu` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles). Rows, selection marks, dividers, and submenus use the action menu layout from the Linear and ChatGPT profiles.
- [ ] `dialog` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles)
- [ ] `drawer` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles)
- [ ] `dropdown-menu` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles). Linear uses the supplied Issues archive’s ActionMenu row, inset highlight, divider, and menu theme. The preview includes a group heading, submenu, and checked option. Verified keyboard and pointer states at 1× and 2×.
- [ ] `hover-card` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles)
- [ ] `popover` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles)
- [ ] `sheet` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles)
- [ ] `tooltip` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles)

### AI and conversation

- [ ] `attachment` — **In progress** (imported from shadcn `base-nova`, adapted to Linear)
- [ ] `bubble` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles with incoming and outgoing variants)
- [ ] `code-block` — **In progress** (imported from shadcn `base-nova`, adapted to Linear)
- [ ] `marker` — **In progress** (imported from shadcn `base-nova`)
- [ ] `message` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles with interactive local conversation preview). The composer and message actions retain their own typography and icon sizes.
- [ ] `message-scroller` — **In progress** (imported from shadcn `base-nova`)
- [ ] `questionnaire` — **In progress** (imported from shadcn `base-nova`, adapted to Linear and ChatGPT). The two profiles share field and choice roles with a larger mobile touch target.
- [ ] `trace` — **In progress** (imported from shadcn `base-nova`, adapted to Linear)

### Docs recipes

- [ ] [Toolbar and navbar sizing](design-systems.md#align-controls-in-a-toolbar-or-navbar) — **In progress**. Shared Amenus UI `toolbarVariants` recipe previewed in the catalog header, component navigation, and iteration toolbar.

- [ ] Conversation with a composer — **In progress** in the `message` preview. Uses local sample messages and the ChatGPT reference above.

- [ ] [Data Table](https://ui.shadcn.com/docs/components/base/data-table) with Table and TanStack Table.
- [ ] [Date Picker](https://ui.shadcn.com/docs/components/base/date-picker) with Calendar and Popover.
- [ ] [Typography](https://ui.shadcn.com/docs/typeset) for headings, body text, and prose.
