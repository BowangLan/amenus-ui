# Amenus UI component roadmap

## From upstream to release

1. **Import.** Start with shadcn or another source. For shadcn, run `pnpm exec shadcn add <component> --cwd apps/web` from the workspace root. Keep the component in `packages/ui/src/components/`. Record its source beside the roadmap entry and preserve any required attribution.
2. **Adapt.** Customize the component for Amenus UI and preview it in `apps/web`. Leave the checkbox open while you iterate and annotate the entry as **In progress**.
3. **Prepare for release.** Once you're satisfied with the component, add its distribution entry to `registry.json` → `items`. Run `pnpm check` and `pnpm build`. Verify the registry item installs into a separate shadcn project, then check it off as **Ready to publish**. For a docs recipe, verify the preview and usage example.
4. **Publish.** When the item is released, mark it **Published** and add a link to its public install URL or release.

A draft pushed to the public GitHub repository is visible as source code. The entry in `registry.json` → `items` controls whether it is offered as a registry install.

## Existing starter

- [x] Status Badge (`status-badge`) is previewed in the docs and listed in `registry.json` → `items[].name` as `status-badge`. Its install was verified in a clean consumer.

## shadcn baseline

The checklist uses the general-purpose items with `items[].type` set to `registry:ui` in the [Base Nova registry](https://ui.shadcn.com/r/styles/base-nova/registry.json). The preset is set in `packages/ui/components.json` → `style`.

### Foundations

- [ ] `avatar` — **In progress** (imported from shadcn `base-nova`)
- [ ] `badge` — **In progress** (imported from shadcn `base-nova`)
- [ ] `button` — **In progress** (imported from shadcn `base-nova`)
- [ ] `button-group` — **In progress** (imported from shadcn `base-nova`)
- [ ] `direction` — **In progress** (imported from shadcn `base-nova`)
- [ ] `kbd` — **In progress** (imported from shadcn `base-nova`)
- [ ] `separator` — **In progress** (imported from shadcn `base-nova`)
- [ ] `toggle` — **In progress** (imported from shadcn `base-nova`)
- [ ] `toggle-group` — **In progress** (imported from shadcn `base-nova`)

### Forms and inputs

- [ ] `checkbox` — **In progress** (imported from shadcn `base-nova`)
- [ ] `combobox` — **In progress** (imported from shadcn `base-nova`)
- [ ] `field` — **In progress** (imported from shadcn `base-nova`)
- [ ] `form` (not emitted as a file by shadcn `base-nova --all`)
- [ ] `input` — **In progress** (imported from shadcn `base-nova`)
- [ ] `input-group` — **In progress** (imported from shadcn `base-nova`)
- [ ] `input-otp` — **In progress** (imported from shadcn `base-nova`)
- [ ] `label` — **In progress** (imported from shadcn `base-nova`)
- [ ] `native-select` — **In progress** (imported from shadcn `base-nova`)
- [ ] `radio-group` — **In progress** (imported from shadcn `base-nova`)
- [ ] `select` — **In progress** (imported from shadcn `base-nova`)
- [ ] `slider` — **In progress** (imported from shadcn `base-nova`)
- [ ] `switch` — **In progress** (imported from shadcn `base-nova`)
- [ ] `textarea` — **In progress** (imported from shadcn `base-nova`)

### Feedback and status

- [ ] `alert` — **In progress** (imported from shadcn `base-nova`)
- [ ] `empty` — **In progress** (imported from shadcn `base-nova`)
- [ ] `progress` — **In progress** (imported from shadcn `base-nova`)
- [ ] `skeleton` — **In progress** (imported from shadcn `base-nova`)
- [ ] `sonner` (not included in shadcn `base-nova --all`)
- [ ] `spinner` — **In progress** (imported from shadcn `base-nova`)
- [ ] `toast` — **In progress** (imported from shadcn `base-nova`)

### Layout and data display

- [ ] `accordion` — **In progress** (imported from shadcn `base-nova`)
- [ ] `aspect-ratio` — **In progress** (imported from shadcn `base-nova`)
- [ ] `calendar` — **In progress** (imported from shadcn `base-nova`)
- [ ] `card` — **In progress** (imported from shadcn `base-nova`)
- [ ] `carousel` — **In progress** (imported from shadcn `base-nova`)
- [ ] `chart` — **In progress** (imported from shadcn `base-nova`)
- [ ] `collapsible` — **In progress** (imported from shadcn `base-nova`)
- [ ] `item` — **In progress** (imported from shadcn `base-nova`)
- [ ] `resizable` — **In progress** (imported from shadcn `base-nova`)
- [ ] `scroll-area` — **In progress** (imported from shadcn `base-nova`)
- [ ] `table` — **In progress** (imported from shadcn `base-nova`)

### Navigation

- [ ] `breadcrumb` — **In progress** (imported from shadcn `base-nova`)
- [ ] `menubar` — **In progress** (imported from shadcn `base-nova`)
- [ ] `navigation-menu` — **In progress** (imported from shadcn `base-nova`)
- [ ] `pagination` — **In progress** (imported from shadcn `base-nova`)
- [ ] `sidebar` — **In progress** (imported from shadcn `base-nova`)
- [ ] `tabs` — **In progress** (imported from shadcn `base-nova`)

### Overlays and menus

- [ ] `alert-dialog` — **In progress** (imported from shadcn `base-nova`)
- [ ] `command` — **In progress** (imported from shadcn `base-nova`)
- [ ] `context-menu` — **In progress** (imported from shadcn `base-nova`)
- [ ] `dialog` — **In progress** (imported from shadcn `base-nova`)
- [ ] `drawer` — **In progress** (imported from shadcn `base-nova`)
- [ ] `dropdown-menu` — **In progress** (imported from shadcn `base-nova`)
- [ ] `hover-card` — **In progress** (imported from shadcn `base-nova`)
- [ ] `popover` — **In progress** (imported from shadcn `base-nova`)
- [ ] `sheet` — **In progress** (imported from shadcn `base-nova`)
- [ ] `tooltip` — **In progress** (imported from shadcn `base-nova`)

### AI and conversation

- [ ] `attachment` — **In progress** (imported from shadcn `base-nova`)
- [ ] `bubble` — **In progress** (imported from shadcn `base-nova`)
- [ ] `code-block` — **In progress** (imported from shadcn `base-nova`)
- [ ] `marker` — **In progress** (imported from shadcn `base-nova`)
- [ ] `message` — **In progress** (imported from shadcn `base-nova`)
- [ ] `message-scroller` — **In progress** (imported from shadcn `base-nova`)
- [ ] `questionnaire` — **In progress** (imported from shadcn `base-nova`)
- [ ] `trace` — **In progress** (imported from shadcn `base-nova`)

### Docs recipes

- [ ] [Data Table](https://ui.shadcn.com/docs/components/base/data-table) with Table and TanStack Table.
- [ ] [Date Picker](https://ui.shadcn.com/docs/components/base/date-picker) with Calendar and Popover.
- [ ] [Typography](https://ui.shadcn.com/docs/typeset) for headings, body text, and prose.
