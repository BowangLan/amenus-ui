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

The [design system profiles](design-systems.md) share component roles, variants, and state treatments. The Linear adaptation uses the supplied _Issues › Assigned.mhtml_ archive. The shared theme takes its dark surfaces from the saved HTML style properties, light and raised surfaces from the startup CSS, and typography and control sizes from the archived stylesheets. Missing runtime colors and controls absent from the capture are approximations. The docs catalog previews the sidebar, toolbar, and grouped rows together. The ChatGPT profile uses the supplied _Evaluate Personal Website.mhtml_ archive, saved with `html[data-appearance-preset="codex"][data-theme="dark"]`, including the light palette in its stylesheets. The same limits apply to controls and states absent from this capture. All adaptations remain drafts.

### Foundations

- [ ] `avatar` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles)
- [ ] `badge` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles)
- [ ] `button` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles with shared size, emphasis, intent, and icon-only variants)
- [ ] `button-group` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles with single dividers for horizontal and vertical groups and mirrored corners in RTL)
- [ ] `direction` — **In progress** (imported from shadcn `base-nova`)
- [ ] `kbd` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles)
- [ ] `separator` — **In progress** (imported from shadcn `base-nova`)
- [ ] `toggle` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles)
- [ ] `toggle-group` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles)

### Forms and inputs

- [ ] `checkbox` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles)
- [ ] `combobox` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles)
- [ ] `field` — **In progress** (imported from shadcn `base-nova`, adapted to Linear)
- [ ] `form` (not emitted as a file by shadcn `base-nova --all`)
- [ ] `input` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles with paired field and action sizes)
- [ ] `input-group` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles with composer variant)
- [ ] `input-otp` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles)
- [ ] `label` — **In progress** (imported from shadcn `base-nova`)
- [ ] `native-select` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles)
- [ ] `radio-group` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles)
- [ ] `select` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles)
- [ ] `slider` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles)
- [ ] `switch` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles)
- [ ] `textarea` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles)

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
- [ ] `card` — **In progress** (imported from shadcn `base-nova`, adapted to Linear)
- [ ] `carousel` — **In progress** (imported from shadcn `base-nova`)
- [ ] `chart` — **In progress** (imported from shadcn `base-nova`, adapted to Linear)
- [ ] `collapsible` — **In progress** (imported from shadcn `base-nova`)
- [ ] `item` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles)
- [ ] `resizable` — **In progress** (imported from shadcn `base-nova`)
- [ ] `scroll-area` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles)
- [ ] `table` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles)

### Navigation

- [ ] `breadcrumb` — **In progress** (imported from shadcn `base-nova`, adapted to Linear)
- [ ] `menubar` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles)
- [ ] `navigation-menu` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles)
- [ ] `pagination` — **In progress** (imported from shadcn `base-nova`)
- [ ] `sidebar` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles, with leading icon size and stroke weight calibrated against the supplied ChatGPT sidebar screenshot)
- [ ] `tabs` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles with an issue views preview using sample data)

### Overlays and menus

- [ ] `alert-dialog` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles)
- [ ] `command` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles)
- [ ] `context-menu` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles)
- [ ] `dialog` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles)
- [ ] `drawer` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles)
- [ ] `dropdown-menu` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles)
- [ ] `hover-card` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles)
- [ ] `popover` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles)
- [ ] `sheet` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles)
- [ ] `tooltip` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles)

### AI and conversation

- [ ] `attachment` — **In progress** (imported from shadcn `base-nova`, adapted to Linear)
- [ ] `bubble` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles with incoming and outgoing variants)
- [ ] `code-block` — **In progress** (imported from shadcn `base-nova`, adapted to Linear)
- [ ] `marker` — **In progress** (imported from shadcn `base-nova`)
- [ ] `message` — **In progress** (imported from shadcn `base-nova`, adapted to the Linear and ChatGPT profiles with interactive local conversation preview)
- [ ] `message-scroller` — **In progress** (imported from shadcn `base-nova`)
- [ ] `questionnaire` — **In progress** (imported from shadcn `base-nova`, adapted to Linear)
- [ ] `trace` — **In progress** (imported from shadcn `base-nova`, adapted to Linear)

### Docs recipes

- [ ] Conversation with a composer — **In progress** in the `message` preview. Uses local sample messages and the ChatGPT reference above.

- [ ] [Data Table](https://ui.shadcn.com/docs/components/base/data-table) with Table and TanStack Table.
- [ ] [Date Picker](https://ui.shadcn.com/docs/components/base/date-picker) with Calendar and Popover.
- [ ] [Typography](https://ui.shadcn.com/docs/typeset) for headings, body text, and prose.
