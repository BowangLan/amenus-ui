# ChatGPT profile

Draft · [Configuration](profile.json)

## Sources and scope

The supplied _Evaluate Personal Website.mhtml_ was saved with `html[data-appearance-preset="codex"][data-theme="dark"]`. Its stylesheets include the light palette. Use the supplied sidebar screenshot to calibrate icons and project disclosures. The design prioritizes reading space, neutral toolbar actions and a blue composer submission. Treat controls and states absent from the capture as adaptations.

Run `pnpm compare:profile chatgpt --source "/path/to/Evaluate Personal Website.mhtml"` to check the [first five project and chat entries](reference.json). Their `--height-token-row` is 36px, with a 1px gap. Tops at 300, 337 and 374px establish a 37px step. Exclude browser shortcuts, which use the shorter 35px `--nav-item-height`.

## Conversation

Use system sans at 14px/20px for the interface and 16px/24px for body text. The archive’s `--thread-content-max-width` is 48rem. Available space explains narrower rendered threads. Check the Message preview with a draft in the composer.

- Incoming messages use a filled bubble in `{color.secondary}` (`#f3f3f3` light, `#303030` dark) so they read against the card. ChatGPT's own replies flow as unfilled prose, but the shared bubble check in `check:profiles` forbids a transparent incoming fill. Outgoing messages use 16px/26px text, 10px 16px padding and 22px corners. A single line occupies 46px. Use `#173e76` in dark and `#e8f3fe` with `#0c274a` ink in light.
- A 36px submit action plus 8px on each side produces a 52px composer. Derive the 26px radius from half the control height plus the outer gutter. Keep the input unpadded at 16px/24px and the composer buttons pill-shaped. Submit uses `#2c67c5`.

## Hierarchy and states

| Role   | Light     | Dark      |
| ------ | --------- | --------- |
| Canvas | `#fcfcfc` | `#000`    |
| Text   | `#0d0d0d` | `#ededed` |
| Card   | `#fff`    | `#212121` |
| Popup  | `#fff`    | `#1b1b1b` |

The default solid action follows `--solid`, independent of accent `--primary`. In dark mode check neutral `#ededed`, accent `#2c67c5`, solid danger `#ba2623` and outlined danger text `#ff6764`. Danger outline keeps its resting stroke on hover. Danger outline and ghost use distinct tinted hover and press fills, separate from neutral feedback. Keyboard focus on buttons has a 2px outline offset outward by 2px. Inactive tabs use weight 400, active tabs 500.

Paint field boundaries inside the box so the content does not shift. Focus on grouped fields and header search changes the 1px inset shadow. Invalid inputs and groups get a separate 1px inset treatment. Hover must preserve either state. Joined controls use actual borders so adjacent buttons share one line.

## Geometry and composition

- In `xs`, `sm`, default and `lg` order, heights are 24, 32, 36 and 40px. Actions, fields and pickers use 4px corners at `xs` and 8px otherwise. Default buttons use 14px/21px labels with a 6px gap and no border. Small icon buttons are 32px square.
- Horizontal insets are 8, 12, 12 and 14px. Field and add-on type is 12, 14, 14 and 16px. Keep large action and picker labels at 14px. Grouped input start spacing after an add-on is 4, 8, 6 and 10px. Default native padding is 12px/36px. Carets are 16px at `xs` and 18px otherwise.
- Use large spacing anchored to the 20px dialog gutter. Check the Savings goal card and form at 20px with a 10px label gap. Small cards use 16px. Launch checklist, Build monitor, File browser and Notification settings share 36px compact rows. Check a 12px content gap and 10px inset on checklist items.
- A 52px header contains 36px controls, 21px search leading and 20px icon-only glyphs. Preserve control height when wrapping at 375px. The inset has no frame or shadow. Dark header dividers are 1px at 15% white. Interactive Item and Table hover uses `--accent` at 10% white in dark with a 100ms transition.

## Sidebar and icon alignment

At 340px sidebar width use 14px/400 labels in sidebar ink and row padding of 6px 8px 6px 10px. Maintain a 20px icon slot. The glyph center lies 20px from the row start and the label starts at 36px. Check the actual stroked artwork spans 13–16px with a 1.25px stroke (±0.05px). Focus uses a solid 2px outline offset inward by 2px with no shadow.

Derive `--ui-check`, menu icons and indicators from 16px `--ui-item-icon`. Match leading and trailing button icons, notification labels, sidebar buttons and project disclosures. Use `data-sidebar="menu-button"` to preserve alignment under a collapsible trigger. Inspect Workspace sidebar, Launch checklist, Rebuild, View full report and Continue. Navigation triggers retain 18px glyphs.

## Overlays and supporting controls

- Menus use 10px padding, 16px corners and 8px backdrop blur. Menu rows have a 36px minimum, 6px 10px padding, 6px gap and 12px radius. Divider margins are 8px. Dialogs use a 450px width, 20px padding and gap and 16px corners. Tooltips use 14px/18px type and a 16px radius.
- Use 16px choice marks, 2px checkbox corners, 6px radio and questionnaire dots and a 10px radio gap. The switch is 32×19px with a 13px thumb inset 3px.
- Badges are 22px tall with 2px corners, 6px insets and a 4px gap. Avatar diameter/initials pairs are 20/10, 24/11 and 32/14px to fit two initials and presence. Check the largest size in Team access and Team chat.

## Field fill

As an Amenus adaptation, mix 30% `--input` with 70% transparent for `--ui-field`. Check that the input and grouped amount in Savings goal share the same fill in both schemes.

## Additional Amenus adaptations

Use white text on the darker success action. Darken the green on hover and press to preserve contrast. Labeled extra-small, small and large actions reduce their icon-side inset by 1px. The leading sidebar stroke is 1.875 units in the 24-unit SVG, yielding 1.25px at 16px. Check the painted paths and both icon positions on Button and Workspace sidebar.
