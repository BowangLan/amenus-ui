# Vercel

Use the compact monochrome controls from the public Geist examples for dashboard forms and toolbars, on the surfaces of the authenticated dashboard.

## Evidence and limits

### Authenticated dashboard

Measured a saved MHTML capture of the projects overview on 2026-12-20 in Chrome at 1440 × 950, 1×, with scripts disabled and network requests blocked. The capture was saved in the dark scheme. Light values come from the same stylesheet's Geist tokens, read by switching the theme class. Some module styles kept their dark values after the switch, so light values are recovered from tokens, not rendered. The archive stays local and contains account data. Fonts were not embedded.

| Role                      | Light                       | Dark      | Geist token        |
| ------------------------- | --------------------------- | --------- | ------------------ |
| Page and sidebar surface  | #fafafa                     | #000      | background-200     |
| Card, popover and field   | #fff                        | #0a0a0a   | background-100     |
| Muted fill, row hover     | #f2f2f2                     | #1a1a1a   | gray-100           |
| Selected nav row, divider | #ebebeb                     | #1f1f1f   | gray-200           |
| Secondary button border   | #ebebeb                     | #2e2e2e   | gray-400           |
| Card, field and menu ring | black 8%                    | white 14% | gray-alpha-400     |
| Secondary text and icons  | #4d4d4d                     | #a1a1a1   | gray-900           |
| Ink                       | #171717                     | #ededed   | gray-1000          |
| Focus and link            | #0072f5 focus, #0068d6 link | #52a8ff   | blue-700, blue-900 |

Sidebar: 256px including a 1px gray-200 right border, 8px container inset, 36px rows with a 1px gap and 6px radius, 16px icons starting 12px inside the row, 14px labels at weight 500. Inactive rows use gray-900 ink and gray-100 on hover; the current row uses gray-200 with gray-1000 ink. Project cards use a 6px radius, 16px padding, background-100 and a gray-alpha-400 ring with Geist's small shadow (0 2px 2px black 4% light, 0 1px 2px black 16% dark). Dividers in lists use the same ring color. Menus and popovers use background-100, a 12px radius and Geist's menu shadow. Keyboard hints are 20px high with a 4px radius. Count badges use amber-900 ink (#a35200 or #f2a20d). Intent colors come from the Geist green, amber and red scales. Primary hover uses Geist's 22% and 80% fills.

### Public Geist examples

Measured [buttons](https://vercel.com/geist/button), [inputs](https://vercel.com/geist/input) and [menu triggers](https://vercel.com/geist/menu) on 2026-12-16 in Chromium at 1440 × 950, 1×. Loaded the server markup and stylesheets, disabled scripts and transitions for state measurements, and switched the theme classes. Measurements use CSS pixels. Font assets were excluded from the source replay, so glyph widths remain unverified. This draft has no authenticated dashboard reference.

| Size    | Height | Type | Radius | Button inset, including label | Input inset |
| ------- | ------ | ---- | ------ | ----------------------------- | ----------- |
| Small   | 32     | 14   | 6      | 6 + 6                         | 12          |
| Default | 36     | 14   | 6      | 10 + 6                        | 12          |
| Large   | 40     | 16   | 8      | 14 + 6                        | 12          |

Buttons use weight 500 and a 150ms cubic-bezier(0.4, 0, 0.2, 1) transition. Primary ink and fill reverse from white on #171717 to #0a0a0a on #ededed. The menu button measured 36px. Fields use weight 400 on opaque white or #0a0a0a. The wrapper paints a 1px outer shadow in black at 8% or white at 14%. Focus replaces this with a 34% or 51% edge and a 4px halo at 16% or 24%, respectively. The existing picker adaptation uses the same outer stroke and focus halo without reserving border space, but keeps the secondary fill and its own hover fill. This picker recipe preserves the local legacy behavior; it is not a new measurement of Geist select.

## Adaptations and review

The extra-small 28px step, 32px menu rows, blue action focus, and inherited press, selection, disabled, invalid and elevation recipes are adaptations. Soft buttons and pickers rest on gray-100 and step to gray-200 on hover. The card ring is drawn by the frame shadow with a zero ring width, because the ring color (gray-alpha-400) differs from the divider color (gray-200). The panel radius follows the 6px dashboard cards, so toasts, empty states and drawers also use 6px. Field placeholders follow the muted text and are darker than Geist's gray-800 placeholder. Keep the bundled Geist family opt-in. Check the Input size matrix against an offline copy of the Geist input page with styles embedded using the adjacent reference mapping. It compares height, both inline insets, font size and weight for each size. The shared 1.5 line height gives 14px fields a 21px line box compared with Geist’s 20px. Both use 24px for large fields. Check Button and Team access for icon insets, field alignment, focus visibility, group seams and menu edges at 1× and 2× in both schemes. Open menu contents, the sidebar's 10px icon-to-label gap (the shared sidebar recipe uses 6px), hover and press states in the dashboard, keyboard navigation in the source, touch behavior and the rendered light scheme still need independent comparison.
