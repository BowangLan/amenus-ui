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

The checklist uses the general-purpose items with `items[].type` set to `registry:ui` in the [Radix Nova registry](https://ui.shadcn.com/r/styles/radix-nova/registry.json). The preset is set in `packages/ui/components.json` → `style`.

### Foundations

- [ ] `avatar`
- [ ] `badge`
- [ ] `button`
- [ ] `button-group`
- [ ] `direction`
- [ ] `kbd`
- [ ] `separator`
- [ ] `toggle`
- [ ] `toggle-group`

### Forms and inputs

- [ ] `checkbox`
- [ ] `combobox`
- [ ] `field`
- [ ] `form`
- [ ] `input`
- [ ] `input-group`
- [ ] `input-otp`
- [ ] `label`
- [ ] `native-select`
- [ ] `radio-group`
- [ ] `select`
- [ ] `slider`
- [ ] `switch`
- [ ] `textarea`

### Feedback and status

- [ ] `alert`
- [ ] `empty`
- [ ] `progress`
- [ ] `skeleton`
- [ ] `sonner` (toast notifications)
- [ ] `spinner`

### Layout and data display

- [ ] `accordion`
- [ ] `aspect-ratio`
- [ ] `calendar`
- [ ] `card`
- [ ] `carousel`
- [ ] `chart`
- [ ] `collapsible`
- [ ] `item`
- [ ] `resizable`
- [ ] `scroll-area`
- [ ] `table`

### Navigation

- [ ] `breadcrumb`
- [ ] `menubar`
- [ ] `navigation-menu`
- [ ] `pagination`
- [ ] `sidebar`
- [ ] `tabs`

### Overlays and menus

- [ ] `alert-dialog`
- [ ] `command`
- [ ] `context-menu`
- [ ] `dialog`
- [ ] `drawer`
- [ ] `dropdown-menu`
- [ ] `hover-card`
- [ ] `popover`
- [ ] `sheet`
- [ ] `tooltip`

### Docs recipes

- [ ] [Data Table](https://ui.shadcn.com/docs/components/radix/data-table) with Table and TanStack Table.
- [ ] [Date Picker](https://ui.shadcn.com/docs/components/radix/date-picker) with Calendar and Popover.
- [ ] [Typography](https://ui.shadcn.com/docs/typeset) for headings, body text, and prose.
