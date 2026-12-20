# Cursor profile

Draft · [Configuration](profile.json)

## Sources and scope

The supplied Cursor desktop screenshot (image.png, 2000 × 1249 pixels, dark appearance) shows a conversation, project navigation, a file summary and a composer. No source DOM, font metadata, capture date, display scale or light appearance was supplied. Keep the screenshot local.

The reference prioritizes the conversation. Navigation and metadata recede, the user message sits on a quiet pill and the circular voice action is the brightest solid shape. The app layout, window controls and model selector are outside the profile.

## Geometry and type

The dimensions below are estimates in CSS pixels. The 899px composer and 300px sidebar in the raster fit 768px and 256px at roughly 1.17×. The same ratio fits the small controls and line spacing. Use Inter Variable as a visual approximation and the neutral monospace stack for code.

| Observation in the screenshot                                                                                                  | Profile target and review                                                                                                                                                                                                                                                                                                                                  |
| ------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The first three navigation labels center near y = 76, 115 and 154. The selected row is about 37px high with a 5px outer inset. | Check a 32px sidebar row and 1px gap, with a 4px gutter and 8px corners. The third center should be 66px below the first.                                                                                                                                                                                                                                  |
| Folder icons start near x = 17 and labels near x = 47.                                                                         | Use a 10px start inset, 16px icons and a 10px effective gap. Only leading menu glyphs get the extra 4px margin and lighter stroke. Labels use regular 14px/20px and section captions use 13px.                                                                                                                                                             |
| Reply baselines are about 28px apart. The outgoing bubble is 47px tall and the inset is about 14px.                            | Use 15px/24px conversation type. Incoming messages use a filled bubble (`{color.muted}`) so they read against the card; the shared bubble check in `check:profiles` forbids a transparent incoming fill. Outgoing messages use 8px by 12px padding with no border, yielding 40px and a 20px radius. Keep the shared tighter joins on consecutive messages. |
| The composer is 52px tall with 33px circular actions inset by about 9px.                                                       | The 28px control and two 8px gutters yield 44px. Derive the 22px radius from those roles. Only composer icon buttons become circles. Use the white action for enabled submit and the darker disk for the leading menu.                                                                                                                                     |
| The file summary has a fine edge and approximately 14px corners.                                                               | Keep 12px panel corners, a single border and flat controls. Reserve a diffuse shadow for floating menus and dialogs.                                                                                                                                                                                                                                       |

## Surfaces and states

Sampled dark fills are `#141515` for the canvas, `#141415` for the sidebar, `#191919` for the file card, `#1f1f1f` for the composer, `#222323` for the sent message and `#262627` for selected navigation. The selected row and ordinary highlights share the accent. The message shares the muted surface so it remains distinct from the primary action. Use the action's `#f5f5f5` as strong ink and approximate secondary text with gray. Green and red follow the change counts.

Light mode is inferred. White cards and composer sit on an off-white canvas with charcoal ink, pale gray selection and a dark submit action. Both modes use a blue focus ring and links. Hover brightens dark surfaces and darkens light ones. Primary press mixes more inverse ink into the fill and release returns to hover. Keep shared disabled treatments, destructive validation, touch minimums, field fill, compact spacing and size steps (20/24/28/32px). Only the selected row was visible in the reference. Interaction states, light mode, overlays and narrow layouts have no independent source measurements.

## Review

Compare Message with Team chat and Sidebar with Workspace sidebar in both schemes. Check standalone and grouped messages, wrapping at narrow widths, centered glyphs, long labels, the open prompt menu and keyboard focus. Switch systems with an unsent draft and confirm it survives. Inspect the composer stroke and panel edges at 1× and 2×. No archive comparison is available for this raster.

The shared catalog toolbar needs 41px to fit its controls and padding. Keep the neutral 44px height there. The source window title bar is not a measurement for that toolbar.

The first review used the current neutral styles because Cursor had no previous rendering. In the Message preview at 1280px, the composer measured 768 × 44px, the buttons 28 × 28px and the single-line outgoing bubble 40px high. At 375px and 2×, the composer measured 317 × 44 CSS pixels and the same message wrapped to 64px. Both schemes retained the draft across profile changes and supported keyboard selection in the prompt menu.

## Additional Amenus adaptations

The leading sidebar glyph uses a 1.6-unit stroke on its 24-unit grid. Check the paths and the spacing to their labels in Workspace sidebar. Disabled field and button fills use shared disabled colors. Selected controls keep their dimmed active state.
