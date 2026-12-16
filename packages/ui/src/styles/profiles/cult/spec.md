# Cult UI profile

Draft · [Configuration](profile.json)

## Sources and scope

The [Cult UI homepage](https://www.cult-ui.com/) and [component docs](https://www.cult-ui.com/docs/components/dynamic-island) supply the light and dark palettes, chart colors and three levels of soft shadows. The docs load Geist and Geist Mono. To include both in an application, import `@amenus/ui/fonts/geist.css` alongside `@amenus/ui/profiles/cult.css` and the core stylesheet. The registry ships the profile with `amenus-core`. Registry consumers can supply Geist and Geist Mono themselves.

- The size scale follows the 28px preview tabs, 32px header links, 36px rail action and 48px homepage action. Actions use pill corners and scale to 99% on press when motion is enabled. The large size uses the symmetric 24px inset of the secondary homepage action.
- Consecutive component links in the docs sidebar measure 28px high and start 30px apart. The introductory links use a taller 32px row. Amenus uses the component links for its catalog.
- The docs rail card supplies the 16px radius, 16px inset and 12px gap. Fields and pickers use the site's 10px base radius. Their sizes, menu and dialog geometry, and status colors are estimates for shared controls absent from the reference.

Use the public pages for manual comparison. No local archive mapping is available. Review the following targets in the catalog and composed blocks in both schemes.

## Contrast and hierarchy

Use Geist Variable at 14px/20px for the interface. Check that the 500 weight loads and that code uses Geist Mono. The primary action inverts the page colors through `--ui-action` → `--primary` → `--foreground`. Its label uses the page background. Preserve the hairline included in each soft shadow.

| Role                      | Light     | Dark      |
| ------------------------- | --------- | --------- |
| Canvas and primary label  | `#fff`    | `#0a0a0a` |
| Body ink and primary fill | `#171717` | `#eee`    |

## Controls

| CSS pixels             | xs  | sm  | default | lg  |
| ---------------------- | --- | --- | ------- | --- |
| Control height         | 28  | 32  | 36      | 48  |
| Action inset           | 12  | 12  | 16      | 24  |
| Field and picker inset | 12  | 12  | 16      | 16  |
| Field and picker type  | 13  | 14  | 14      | 14  |

- Use a 56px toolbar. Default actions have 14px/21px labels with a 6px gap. Check the large homepage action at 48px with 16px type, an 8px gap and symmetric 24px padding in both schemes. Preserve the press effect only when motion is allowed.
- Extend pill ends to popup triggers, toggles, tabs, navigation and joined groups. Plain toggles, tabs and toolbar links are borderless. Outline toggles keep their 1px stroke. Fields and pickers retain 10px corners throughout the scale. Check 16px carets and navigation glyphs and 16px/38px default native padding.
- The sidebar's 2px gap is independent of menu and compact row spacing. Check the first and last component link to catch drift.

## Layout review

The docs rail card anchors compact spacing. In Savings goal, check 16px card and form spacing with 8px between label and field. Small cards use 12px. Launch checklist uses 32px compact rows with a 10px gap and 8px inset.

- Menu rows are 32px high with 6px corners, 8px start insets and an 8px gap. Divider margins are 4px vertically. Dialogs are 384px wide with 16px corners, padding and gap. Tooltips use 12px/16px text and 10px corners.
- Use 24px pill badges with 8px insets and a 6px gap. Avatar diameter/initials pairs are 18/9, 24/11 and 32/14px. Choice marks are 16px with 3px checkbox corners, 6px radio and questionnaire dots and 8px between radio choices.

## Field fill

As an Amenus adaptation, mix 30% `--input` with 70% transparent for `--ui-field`. Check that the input and grouped amount in Savings goal share the same fill in both schemes.

## Additional Amenus adaptations

The optional Geist stylesheet provides a local Arial or Liberation Sans fallback at 107% size. In Linux Chromium at 14px/20px and weight 500, “Invite members” measured 102px with Geist, 110px with system UI and 102px with the fallback. Baselines matched at 15px. Check Team access with web fonts blocked. The adjustment targets compact Latin labels, and other platforms remain unmeasured.
