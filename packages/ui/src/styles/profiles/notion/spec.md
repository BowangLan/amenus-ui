# Notion profile

Draft · [Configuration](profile.json)

## Sources and scope

The reference is `Links 2 _ Default view _ Notion.mhtml`, saved with `body.notion-dark-theme`. Its stylesheet defines both `:root` and `.notion-dark-theme`. The [Notion profile](profile.json) maps `--c-bacPri` to `--background`, `--c-bacSec` to `--sidebar`, and `--c-texPri` to `--foreground`.

- The New action uses `--c-bluBacAccPri` for `--primary` and `--c-bluTexInvPri` for `--primary-foreground`. Its 28px height, 8px horizontal padding and 6px outer corners define the default action. The other heights come from sidebar mini actions, page actions and search. Applying this scale to fields and pickers is an adaptation.
- The saved filter button and view tab use `--ca-bacIntTra` for the base tint. The profile maps it to `--accent`. On the unselected tab, `:hover` uses that tint with muted text. The selected tab keeps the same tint at rest with `--foreground` text. Its `:hover` uses `--control-hover` at 1.5 times the base alpha. On either tab, `:active` uses `--control-active` at twice the base alpha until release.
- In the Table preview, `--ui-section-height` follows the 36px header and `--ui-row-height` follows the 37px rows, including the 1px rule. The header and cell rules use `--border-secondary-translucent` from `--ca-borSecTra` so a row highlight shows through.
- Use `<Badge variant="soft" intent="accent">` for the blue tag and `intent="success"` for green. The 20px tags pair the archive’s `--c-bluTexPri` and `--ca-bluBacTerTra` or their green equivalents. The shared profile extrapolates other controls, including menus, dialogs and the composer.

## Border colors

The Notion profile uses the archive’s opaque palette for field edges and dividers. The capture has no text input, so the field mappings are design choices. The database and checkbox mappings come from the saved elements.

| Use                                                | Profile property                                     | Archive property | Light       | Dark        |
| -------------------------------------------------- | ---------------------------------------------------- | ---------------- | ----------- | ----------- |
| Inputs, pickers, popup search and neutral outlines | `--input`                                            | `--c-borPri`     | `#e6e5e3`   | `#383836`   |
| Field hover                                        | `--ui-field-hover` → `--border-strong`               | `--c-borStr`     | `#d4d3cf`   | `#5f5e59`   |
| Dividers and sidebar edge                          | `--border`                                           | `--c-borSec`     | `#f0efed`   | `#2c2c2b`   |
| Database grid                                      | `--border-secondary-translucent`                     | `--ca-borSecTra` | `#2a1c0012` | `#fffff315` |
| Unchecked checkbox and radio outlines              | `--ui-choice-border` → `--border-strong-translucent` | `--ca-borStrTra` | `#1b150030` | `#fffceb4e` |

The radio and questionnaire indicators follow the checkbox. For colored outlines, `--intent-border` selects the matching hue’s primary border. For example, `intent="warning"` uses `--border-yellow` from `--c-yelBorPri`. The popup shadow follows `--c-shaOutLg`, including its translucent light edge and opaque dark edge.

Run `pnpm compare:profile notion --source "/path/to/Links 2 _ Default view _ Notion.mhtml"` to compare the [mapped rows](reference.json) in the sidebar and Table preview. Unseen controls and states remain estimates.

## Database and sidebar review

- Compare five consecutive page links. The sidebar is 270px wide, with 30px links at 31px intervals, 6px corners, 14px labels at weight 500 and 18px glyphs. The 44px toolbar divider and sidebar’s inset 1px trailing shadow share the secondary edge. Keep the main inset border at zero to avoid doubling the edge.
- Compare a header and three database rows. Header text uses weight 400. Both header and body use 8px horizontal insets. Include the 1px end rule. Check body ink `#2c2c2b` on white in light and `#f0efed` on `#191919` in dark. The blue tag uses `#264a72` over `#0076d934` in light and `#e5f2fc` over `#51a6ff7e` in dark.
- In both schemes check idle, hover, press and release outside the target on sidebar links, neutral toolbar buttons, toggles and tabs. The base tint is 5% `#211b17` in light and 5.5% white in dark. After release, selected controls return to the base tint and others clear. Default database tabs are borderless pills.
- Check the input and input group against adjacent pickers on different surfaces. Keep `--ui-combobox-search-border` fully opaque even after blur. Checkboxes and radios retain their outline on hover and switch to `#2783de` when checked. Warning badges have `#f2e3b7` light and `#504425` dark outlines.

## Controls and composition

Use system sans at 14px/21px. The primary action uses `#2783de` with `#f3f9fd` ink and weight 500. The default label is 14px with 21px leading and a 6px icon gap. Ghost actions, toolbar items and plain toggles have no border. Keep 1px edges for outlines.

| CSS pixels                      | xs  | sm  | default | lg  |
| ------------------------------- | --- | --- | ------- | --- |
| Control height                  | 20  | 24  | 28      | 32  |
| Field, picker and action radius | 4   | 6   | 6       | 8   |
| Field and picker inset          | 6   | 8   | 8       | 10  |
| Field and picker type           | 12  | 14  | 14      | 14  |
| Caret width                     | 14  | 16  | 16      | 16  |

Default native padding is 8px/30px. Use the picker radius on the value trigger and the field radius on inline and focused popup search. Navigation glyphs are 16px.

Adopt compact spacing to fit database density. Check 16px card and form spacing and an 8px label gap in Savings goal. Small cards use 12px. Compact checklist rows use 30px height, 10px gap and 8px inset.

## Menus and smaller elements

The archive’s linked `UISpacePermissionGroupToken` bundle supplies the desktop menu section. The reference group label uses 14.4px leading. Use 18px leading for the 12px label, zero block padding and 6px/8px vertical margins. A 4px panel inset and 1px group gap put its top 10px below the popup top and the next action 9px after its bottom. Verify with both pointer and keyboard.

- Menu options and actions are 30px high with 6px corners, 8px start padding and an 8px gap. Dividers have 4px block margins. Dialogs are 384px wide with 12px corners and 16px padding and gap. Tooltips use 12px/16px type with 6px corners.
- Badges use 4px corners, 6px insets and a 4px gap. Avatar diameter/initials pairs are 20/10, 24/11 and 32/14px. Use 16px choice marks, 3px checkbox corners, 6px radio and questionnaire dots and 8px between radio choices.

## Field fill

As an Amenus adaptation, mix 30% `--input` with 70% transparent for `--ui-field`. Check that the input and grouped amount in Savings goal share the same fill in both schemes.

## Additional Amenus adaptations

Use dark text on the bright red action and lighten its fill on hover and press. Check Button and the destructive confirmation in Launch checklist in both schemes. The tag palette retains its own ink and background overrides.
