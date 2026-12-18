# Vercel

Use the compact monochrome controls from the public Geist examples for dashboard forms and toolbars.

## Evidence and limits

Measured [buttons](https://vercel.com/geist/button), [inputs](https://vercel.com/geist/input) and [menu triggers](https://vercel.com/geist/menu) on 2026-12-16 in Chromium at 1440 × 950, 1×. Loaded the server markup and stylesheets, disabled scripts and transitions for state measurements, and switched the theme classes. Measurements use CSS pixels. Font assets were excluded from the source replay, so glyph widths remain unverified. This draft has no authenticated dashboard reference.

| Size    | Height | Type | Radius | Button inset, including label | Input inset |
| ------- | ------ | ---- | ------ | ----------------------------- | ----------- |
| Small   | 32     | 14   | 6      | 6 + 6                         | 12          |
| Default | 36     | 14   | 6      | 10 + 6                        | 12          |
| Large   | 40     | 16   | 8      | 14 + 6                        | 12          |

Buttons use weight 500 and a 150ms cubic-bezier(0.4, 0, 0.2, 1) transition. Primary ink and fill reverse from white on #171717 to #0a0a0a on #ededed. The menu button measured 36px. Fields use weight 400 on opaque white or #0a0a0a. The wrapper paints a 1px outer shadow in black at 8% or white at 14%. Focus replaces this with a 34% or 51% edge and a 4px halo at 16% or 24%, respectively. The existing picker adaptation uses the same outer stroke and focus halo without reserving border space, but keeps the secondary fill and its own hover fill. This picker recipe preserves the local legacy behavior; it is not a new measurement of Geist select.

## Adaptations and review

The extra-small 28px step, 32px menu rows, blue action focus, raised dark popup, muted text, and inherited hover, press, selection, disabled, invalid and elevation recipes are adaptations. Keep the bundled Geist family opt-in. Check the Input size matrix against an offline copy of the Geist input page with styles embedded using the adjacent reference mapping. It compares height, both inline insets, font size and weight for each size. The shared 1.5 line height gives 14px fields a 21px line box compared with Geist’s 20px. Both use 24px for large fields. Check Button and Team access for icon insets, field alignment, focus visibility, group seams and menu edges at 1× and 2× in both schemes. Open menu contents, keyboard navigation in the source, touch behavior and authenticated states still need independent comparison.
