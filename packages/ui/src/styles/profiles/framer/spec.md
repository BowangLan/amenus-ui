# Framer

Match the compact controls in Framer’s project dashboard and editor. Use the dashboard for project navigation and menus, the editor for tools and the Agent composer.

## Sources and scope

- `Framer.html` (Recent projects, project menu open), `projects.4PIESFU4.css`.
- `Glowing Minimalist – Framer.html` (editor chrome, Pages and Agent panels), `web.S5RFIL4R.css`.

The companion folders were unavailable. The HTML identified the exact builds of the [dashboard CSS](https://app.framerstatic.com/projects.4PIESFU4.css) and [editor CSS](https://app.framerstatic.com/web.S5RFIL4R.css). Restore these under the linked filenames beside the corresponding local saves. Keep the archives and assets out of Git.

Both pages were saved in dark mode. Measurements on 2026-12-16 used Chromium at 1710 × 986 CSS pixels, 1× and 2×, scripts disabled, with the referenced Latin Inter Variable UI font locally available. For light mode, switch the body theme class, `data-framer-theme`, root color scheme and browser preference together and let transitions settle. This reconstructs the stylesheet's light design. The original viewport, capture date and live runtime states are unknown.

## Measurements and choices

Values below are CSS pixels. Rectangles come from `getBoundingClientRect()`. The Fresco variables and rule fallbacks in the two stylesheets supply the colors and states.

- **Project navigation.** The 260px rail includes a 1px divider. The three `.lvg2btf` rows start at 149, 179 and 209, each 239 × 30 with a 10px outer gutter. The active parent has weight 550, but each link resets to 450 with a 14.4px line. A 12px icon starts 10px inside, followed by a 10px gap. Use `--ui-sidebar-row` 30 and zero gap. Keep the shared icon-to-label gap. Selection fills the rounded row, with brighter ink and no weight jump. The hover pseudo-element extends into Framer's gutter. Amenus keeps hover within the hit area.
- **Editor toolbar and dashboard actions.** The editor bar has 50px of content plus a divider. Publish and New Project both use `.b1rdbf0o.pn3co68` at 30px high with 10px side padding, 8px corners and 12px type. Match their outer box and paint to its edge, retaining the shared transparent border for joined controls. Pages, Layers, Assets and the search wrapper `.i1ubxgci` share this height. Search reserves a transparent 1px border. Secondary buttons and inputs use black at 5% or white at 6% over the local surface.
- **Type and density.** Use the bundled Inter Variable in place of Inter Variable UI. Base and medium are 450, headings 550. Dashboard body and project names are 13px. Use 12px for controls and rows, 18px leading for wrapping and 11px for supporting text. The project plan badge is 16px high with 10px type, 4px side padding and 5px corners. Agent tools supply the 20px extra-small size and 5px action corners. Small 25px and large 36px are interpolated and extended sizes. Keep 16px mobile text entry, shared coarse-pointer row expansion and shared round avatars, even though workspace initials use an 8px radius in the source.
- **Project menu.** The open menu is 133 × 272 with 5px padding and a 13px radius. Each `.m8c9l16` has a 30px hit area, 8px radius and 10px inset and gap. Relative tops are 0, 30, 60, 101, 131, 161, 191 and 232. Separators occupy 5 + 1 + 5px at both densities. Use the shared minimum width to accommodate shortcuts. The 1px outline is part of the shadow, outside layout, with a 3px vertical offset and 6px blur on the soft layer. Disable the additional popup ring.
- **Agent.** The 239px composer has 15px corners and a 10px gutter inside a 1px edge. The reference paragraph uses 12px type at 1.4 leading. Use 18px leading in the editable control. Use the active panel fill for the composer and retain Amenus's automatic height and message grouping.

## Surfaces and states

In light and dark respectively, the dashboard canvas is white and `#1d1d1d`, the rail white and `#111`, and the menu white and `#242424`. Use the dashboard canvas across the catalog in preference to the editor's darker work area. Adapt the 10px project thumbnail corners to cards. Keep rail selection (`#f3f3f3` / `#1f1f1f`) separate from menu highlight (`#f2f2f2` / `#2e2e2e`). General text is `#333` / `#ccc`, secondary labels `#666` / `#999`, active labels `#222` / white.

The source tint `#09f` remains the focus color. White over that tint measures 2.9998:1. Use `#0098ff` for primary fills to clear the contract's 3:1 floor. This still falls short of 4.5:1 for small text. Use the depth button's `#18f` hover, the standard button's `#07f` press and restore the resting fill on release. Only blue actions get the light theme's two blue shadows. Preserve keyboard outlines and stronger blue field focus in place of the source's faint active border. Keep invalid outlines visible and disabled controls dimmed. Adapt Fresco's rose destructive and green success colors, darken light theme text links and status ink, and inherit warning defaults. Chart assignment, dialog sizing and unobserved component states are adaptations.

## Review

Run `pnpm compare:profile framer --source <dashboard-html>` on the restored dashboard to compare the first three navigation rows at 2×. The mapping covers height and pitch only. Check Dropdown Menu separately with keyboard and pointer, including the first three items and the divider before the fourth. Check Input and Button at all sizes for aligned edges, then Team Access and Launch Checklist for wrapping and target spacing. In Message, switch profiles while editing and check that the draft survives.

The new ID had no prior rendering. Local Impact captures use the newly registered ID with neutral defaults as the baseline. Review both schemes at 1440px and narrow layouts at 375px. Live Framer interactions, native mobile rendering, non-Latin font metrics and the project canvas content remain outside the archive comparison.

## Additional Amenus adaptations

Keep the bright rose and green solid fills. Pair both with dark text, lightening the fills on hover and press. Use #666 for the light field placeholder and #aaa in dark mode. Check the search field and all solid states in Button, then check the invite form in Team access.

The archive measures no avatar sizes. The large avatar is the shared 32px, not an extended 40px, so a two-line account row stays proportional to the 30px rows and 13px names.
