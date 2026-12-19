# YouTube

A complete, independent clone of the Neutral JSON profile tuned for the Studio recreation of desktop Home. It does not inherit from Neutral at runtime.

## Sources and scope

- [YouTube desktop Home](https://www.youtube.com/) and the [published desktop capture](https://www.capcut.com/resource/what-is-a-youtube-thumbnail) reviewed December 19, 2026. The 1680 × 915 light reference shows a roughly 56 px header, 40 px search and navigation rows, 32 px topic chips, and 12 px media corners. Heights and corners are approximate observations from the raster, not inspected app CSS.
- [Roboto variable, Fontsource 5.3.1](https://github.com/fontsource/font-files/tree/main/fonts/google/roboto). Studio lazy-loads the self-hosted Latin normal subset; other glyphs fall through to the platform font. The bundled Open Font License is next to the font asset.

## Profile choices

- White and near-black canvases, low-contrast surface steps, neutral solid controls, muted metadata, and blue focus. Dark values are approximations; the light capture is the primary reference. Branding remains separate from the primary action role.
- Roboto at normal, medium, and semibold weights; 32 px default controls, 40 px large controls, and smaller 24/28 px choices. Main actions use pill corners, while topic chips and navigation can use the library's square-cornered picker role. Imagery uses the 12 px panel radius.
- Borderless quiet buttons, visibly different hover and pressed paints, an outlined search field, and 36 px item rows in floating menus. Undocumented components keep complete Neutral-derived settings rather than introducing a second style system.

## Review

Inspect the search group, topic strip, thumbnail bounds, and a card overflow menu in Studio → Recreations → YouTube. Test light and dark, keyboard focus, and switching to Neutral. The fixture content, navigation layout, and brand assets are not profile settings; native app parity is out of scope.
