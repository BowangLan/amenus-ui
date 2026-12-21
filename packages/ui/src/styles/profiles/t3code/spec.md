# T3 Code

A complete, independent clone of the Neutral JSON profile tuned to the default theme of the T3 Code web and desktop app. It does not inherit from Neutral at runtime.

## Sources and scope

- The public [pingdotgg/t3code](https://github.com/pingdotgg/t3code) repository at commit `13947a5` (December 20, 2026). Values come from application source, not rendered measurements: `apps/web/src/index.css` (root tokens, sidebar overrides, scrollbar, dialog backdrop) and the primitives in `apps/web/src/components/ui/` (`button.tsx`, `input.tsx`, `menu.tsx`, `popover.tsx`, `sidebar.tsx`) plus `chat/ComposerSurface.tsx` and `chat/TimelineUserMessageRow.tsx`.
- Geometry uses the desktop (`sm:`) values. Below `sm`, T3 Code grows controls by one 4px step for touch; that responsive step is not modelled.
- User-selectable themes (`html[data-theme-id]`), contrast boost, glass blur and the terminal palette are out of scope. Tailwind v4 OKLCH colors were converted to sRGB hex with colorjs.io.

## Profile choices

- **Surfaces.** Light: `zinc-25` (#fcfcfc) canvas, white cards and popovers, `zinc-50` sidebar, `zinc-100` hover. Dark: true black canvas and sidebar, raised surfaces at 97% `neutral-950` + 3% white (#111), translucent white for muted (3%), accent (4%), border (8%) and input (11%).
- **Primary.** Blue `oklch(0.488 0.217 264)` light and `oklch(0.571 0.21 264)` dark with white ink; it is also the ring and link color. Hover is the primary at 90% over the canvas, as in `bg-primary/90`.
- **Type.** System UI first (`-apple-system`, then Inter Variable, Segoe UI), SF Mono stack for code, 14px control text.
- **Controls.** 24/28/32/36px heights, 8px control radius, 4px small radius, 12px inline inset (11px padding plus a 1px border), 8px gap, 16px icons. Fields are 32px with a 2px focus ring in the primary. Disabled controls use 64% opacity in the source; the shared disabled treatment is kept.
- **Menus and overlays.** 28px rows, 4px popup padding, 8px popup corners and one deep, soft drop shadow (`0 16px 40px -18px`). Dialog backdrop is the canvas at 60% (light) or 64% (dark).
- **Sidebar.** 256px wide, 8px content inset, 32px rows with 10px insets and 4px gaps, medium labels at 80% of the muted ink. Selected rows are white in light and 7% white in dark.
- **Conversation.** User turns sit on the message surface (`zinc-200`/`zinc-100` mix light, 92% `neutral-950` dark) with 16px corners and no border. The composer uses the card surface with 16px corners.

## Exceptions

- **Danger solid.** The source uses `red-500` behind white text (3.8:1 light). The shared 4.5:1 floor requires `red-600` (#e7000b) for the solid fill; ink colors keep the source `red-700`/`red-400`.
- **Incoming bubble.** T3 Code renders assistant turns without a bubble. The shared check forbids a transparent incoming fill, so incoming reuses the user-message surface.
- **Sidebar hover.** The light source hover (`zinc-25` on `zinc-50`) is nearly invisible; it is kept as in the source.
- The 52px workspace title bar is not applied to the catalog toolbar, which keeps the Neutral 44px height.

## Review

Not yet reviewed in a browser. Check Button, Input, Dropdown Menu, Sidebar with Workspace sidebar, and Message with Team chat in both schemes. Compare the primary button, field focus ring, menu shadow and dark translucent borders against a running T3 Code build. Unreviewed: touch sizes, user themes, and the composer's circular send action.
