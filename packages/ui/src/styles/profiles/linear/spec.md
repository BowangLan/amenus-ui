# Linear profile

Draft · [Configuration](profile.json)

## Sources and scope

Use the supplied _Issues › Assigned.mhtml_ to reproduce a dense desktop workspace. Dark surfaces come from the saved HTML, light and raised surfaces from startup CSS, and typography and control sizes from archived stylesheets. The saved row's `--row-highlighted-bg` gives the dark highlight. The matching theme generator supplies its light counterpart, panel shadow and density-dependent strokes. _GeoSpatios › Documents.mhtml_ supplies the settings example. Unresolved runtime values, absent controls and conversation styling are approximations.

Run `pnpm compare:profile linear --source "/path/to/Issues › Assigned.mhtml"` with the local archive. The [mapping](reference.json) checks the section heading and first issue in the Tabs preview. Expect a 36px heading at top 0 and a 44px issue at top 38px. Compare subsequent rows manually.

## Workspace and controls

Use Inter Variable at 13px/18px, weight 450, with Berkeley Mono where available. Use compact spacing anchored to the 16px dialog gutter. In Savings goal the form gap and card inset are 16px, the label gap 8px. Small cards use 12px. Compact rows in Launch checklist and Build monitor are 28px high with a 10px content gap and 8px inline inset.

- At `xs`, `sm`, default and `lg`, reserve 20, 24, 28 and 32px. A 44px toolbar holds default controls. Keep the 28px control row when it wraps at 375px.
- Commands are pills. Pickers, fields and grouped inputs share an 8px radius except at `sm` where both use 6px. The field follows the picker even on focus. Popup triggers, navigation, default tabs, toggles and joined controls use picker corners. Navigation glyphs are 14px.
- A default action or picker uses 12px type with `leading-normal` (1.5), 10px inline padding and a 6px gap. Inputs use 13px type. Default single-line inputs and groups share the 10px control inset. Other sizes use 12px insets. The 20px extra-small picker uses 12px type with no block padding so the 18px line fits between the borders. Small and large pickers use 13px type. All three use a 10px leading inset. Default native padding is 10px/26px. The 10px caret sits 11px from the wrapper edge at 1× and 10.5px at 2×.
- Solid actions use `--primary`. Keep `--primary-active` at `#454bad` in light and `#585ec2` in dark. Check keyboard focus inside the native picker and the 1px focus shadow on a navigation popup link.

## Sidebar and list edges

The 244px sidebar uses desktop `DI.itemHeight` of 28px with a 1px gap. Link tops at 58, 87 and 116px establish a 29px step. Resting icons and labels share `labelMuted`. Use `sidebarLinkBg` for hover and `sidebarLinkBgActive` for selection. Item links, interactive rows, issue rows and Table rows share `--background-hover` without transition. Static rows stay clear.

The inset panel and header divider pair `bgBorderFaintThin` with `thinPixel`. The panel adds `shadowLow`. At 2× and above increase contrast as the edge narrows. Check search, toolbar buttons, select, divider and inset at both densities. These are the target LCH values.

| Surface                 | Light             | Dark             |
| ----------------------- | ----------------- | ---------------- |
| Sidebar label and glyph | `37.776 1.25 282` | `60.621 1.2 272` |
| Sidebar hover           | `91.64 0.5 282`   | `8.445 1.3 272`  |
| Sidebar selection       | `89.54 0.5 282`   | `13.845 1.3 272` |
| Row hover               | `94.44 0.5 282`   | `9.345 0.85 272` |
| 1px content edge        | `95.24 0 282`     | `9.84 1.48 272`  |
| 0.5px content edge      | `89.84 0 282`     | `13.08 1.48 272` |

## Settings cards and pickers

The Linear profile maps `SelectTrigger.size="lg"` to the settings picker with `id="general.displayNames-control"` in _GeoSpatios › Documents.mhtml_. Its `border-radius` is 8px, `height` is 30px and `margin-block` is 1px on each side, consuming the full 32px of `--ui-control-lg`. The native picker places those margins on its wrapper. Within a toolbar, `--toolbar-control-height` sets the visible height directly.

The card and picker both use Linear’s `shadowLow` through `--shadow-low`. The card draws an inset outline. The picker clips its fill to the padding box and draws a translucent stroke on `::after` above the shared shadow. The outer stroke uses `--raised-control-border` at rest and `--raised-control-border-hover` on hover or press. Its width follows `--thin-pixel` at each display density.

The archive preserves the layout and caret fill. Its matching theme generator supplies the missing runtime values for the settings card’s elevated palette, including `color.controlSecondary` and `color.controlSecondaryHover`. The saved page uses dark mode. Light mode uses the same theme calculations with Linear’s light palette.

Check the Select settings preview on Dots, Plain and Muted. The card has 10px corners. The picker uses 1px 28px 1px 10px padding, 13px type at weight 450, `leading-normal` (1.5) and a transparent thin border. The 10px caret sits 10px from the right. Keep the custom stroke at inset 0 and the native wrapper stroke inset one thin pixel. Check the Combobox pseudo-element matches the trigger corners.

| Raised surface             | Light                | Dark                     |
| -------------------------- | -------------------- | ------------------------ |
| Card                       | `lch(100% 0 282)`    | `lch(12.945% 1.3 272)`   |
| Picker                     | `lch(100% 0 282)`    | `lch(17.574% 1.589 272)` |
| Immediate hover            | `lch(95.886% 0 282)` | `lch(22.202% 1.975 272)` |
| Text                       | `lch(20% 1 282)`     | `lch(91.201% 1.65 272)`  |
| Caret                      | `lch(40% 1 282)`     | `lch(64.805% 1.65 272)`  |
| Stroke at rest → hover, 1× | black 10.3% → 14.7%  | white 9.9% → 12.4%       |
| Stroke at rest → hover, 2× | black 8.8% → 14.7%   | white 14.9% → 24.8%      |

The low shadow in light mode combines black at 2% (`0 3px 6px -2px`) and 4% (`0 1px 1px`). Dark mode uses 30% black at `0 0.5px 1px 1px`.

## Action menus

The saved Linear page has no open dropdown. Its stylesheet and matching app build define the following layout for a single-line action.

- ActionMenu's `ITEM_HEIGHT` sets `--ui-menu-row` to 32px. The row accepts pointer input across its full width. Its highlight uses `--ui-menu-highlight-inset` of 6px and `--ui-menu-radius` of 8px. Both keyboard focus and pointer highlighting use `menuTheme().color.bgFocus`.
- `ITEM_PADDING_LEFT` sets `--ui-menu-item-gutter` to 14px. `ICON_COLUMN_WIDTH` sets `--ui-menu-icon` to 16px and `LABEL_GAP` sets `--ui-menu-item-gap` to 8px. The label starts 38px from the panel's inner edge when the item has an icon.
- `GROUP_HEADER_HEIGHT` is 30px. A group heading provides its own top spacing. A menu beginning with an action uses `LIST_PADDING` of 6px above it. `DIVIDER_HEIGHT` reserves 12px around the rule. The stroke uses `--thin-pixel` with `--menu-divider`, independently of the outer `--menu-border`.
- The root uses `menuTheme().shadowMedium` and the submenu uses `menuTheme().shadowHigh`. The opening transition approximates Linear's spring in CSS and respects reduced motion.

In the Dropdown menu preview the panel is 175px wide with 12px corners, 6px bottom padding and no top padding above a label. Expect 178px height at 1× and 177px at 2×. Relative tops are 0, 30, 62, 94, 126 and 138px for the label, three actions, divider and final action. Use 12px/500 labels with 8px 14px padding and 13px/450 actions with 14px start and 18px end padding. Hover Duplicate, then use the arrow keys to open Share. The first submenu row aligns vertically with its parent and overlaps its trailing edge by 2px. Escape closes one level at a time.

| Menu LCH           | Light                        | Dark                                |
| ------------------ | ---------------------------- | ----------------------------------- |
| Background         | `100 0 282`                  | `12.72 0.85 272`                    |
| Edge at 1× / 2×    | `90.55 0 282` / `91.9 0 282` | `21.36 1.93 272` / `25.68 1.93 272` |
| Divider at 1× / 2× | `97.3 0 282` / `91.9 0 282`  | `17.04 1.93 272` / `20.28 1.93 272` |
| Label              | `40 1 282`                   | `64.714 1.425 272`                  |
| Idle action        | `20 1 282`                   | `91.1785 1.425 272`                 |
| Focused action     | `10 0 282`                   | `100 0 272`                         |
| Highlight          | `95 0 282`                   | `20.82 1.3 272`                     |

## Other review targets

- Picker options and command results match action menu items: 32px rows, a 14px start inset, an 8px gap and a 6px-inset highlight whose 6px radius is concentric with the 12px popup. Dialogs are 384px wide with a 12px radius and 16px padding and gap. Tooltips use 12px/16px type and 8px corners.
- Checkbox, radio and questionnaire marks are 14px with 8px radio dots. Checkbox radius is 3px. Switch height is 18px. Keep 8px between radio choices.
- Badges are 24px tall with 8px insets and a 6px gap. Avatar diameter/initials pairs are 18/9, 24/11 and 32/13px. Message bubbles use 13px/20px type and 12px corners.

## Field fill

As an Amenus adaptation, mix 30% `--input` with 70% transparent for `--ui-field`. Check that the input and grouped amount in Savings goal share the same fill in both schemes.

## Additional Amenus adaptations

Use white labels for the dark green success action and darken its fill on hover and press. For legible tinted labels, use stronger red ink in light mode and lighter red ink in dark mode. Verify solid and soft states in Button and the status label in Build monitor.

For blocked fonts the optional Inter stylesheet provides a local Arial or Liberation Sans fallback at 108% size. In Linux Chromium at 13px/18px and weight 450, “Notification preferences” measured 151px with Inter, 156px with system UI and 150px with the fallback. The adjusted baseline matched Inter at 14px. Check wrapping in Notification settings while fonts load. Other platforms and non-Latin text remain unmeasured.
