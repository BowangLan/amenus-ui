# Luma profile

Draft · [Configuration](profile.json)

## Sources and scope

The reference is the published [discover page](https://luma.com/discover) and the [Dune: Part Three event page](https://luma.com/fireworks-imk2), read from their live computed styles and the shipped `theme-root` stylesheet. Luma inverts ink and surface between schemes. `--background` is `#fff` in light and `#151515` in dark, and the primary action follows the same inversion (`--gray-90` on white in light, white on black in dark).

- The control scale stacks the published `--input-height` steps with their 1px edge. Use 30px, 38px, and 44px for `sm`, `default`, and `lg`, with 10px, 14px, and 18px horizontal insets and 14px, 16px, and 18px labels. The 24px `xs` step is an extrapolation.
- Round actions to half the row height, matching the observed `Sign In`, `View All` and `Subscribe` buttons. Fields and popups use `--border-radius` (8px), cards use `--card-border-radius` (12px) and dialogs use `--modal-border-radius` (16px).
- Soft actions keep the 64% ink text of `--light-button-*`, and the shared hover uses `--hover-bg-color`. The menu surface stays translucent (`#fffd` in light, 80% `--gray-100` in dark) above a blur.
- Cranberry (`--brand-color`) tints the accent tag and the first chart series. Event themes may tint it further, which the profile does not reproduce. Controls, menus, and dialogs absent from the capture are approximations.

Use the published pages for manual comparison. No local archive mapping is available. Use the following targets to review the adaptation in both schemes.

## Actions and fields

Use system sans with Inter as a fallback, 14px/20px for the interface and 16px/24px for reading. Keep `--ui-action` tied to `--primary` (`#353535` in light and white in dark). Keep brand and green tag colors scoped to tags so they do not change button fills. Tooltips invert against the page. Ordinary controls have no shadow. The layered popup shadow supplies its own hairline.

| CSS pixels                     | xs  | sm  | default | lg  |
| ------------------------------ | --- | --- | ------- | --- |
| Control height                 | 24  | 30  | 38      | 44  |
| Horizontal inset               | 8   | 10  | 14      | 18  |
| Field, picker and action label | 12  | 14  | 16      | 18  |
| Action gap                     | 6   | 6   | 8       | 10  |

- Use a 56px toolbar. Default labels use 16px type with 24px leading. Extend the pill shape to toggles, tabs, popup triggers, navigation and joined control ends. Default toggles, tabs and toolbar links have no border. Keep the outline toggle's 1px stroke.
- Retain 8px corners on grouped fields and pickers at every size, 16px carets and navigation glyphs, and 14px/38px default native padding. Focus changes the field stroke. Verify no extra ring appears.
- Pressed soft actions and toggles double the hover tint. In dark mode the checked switch has a white track. Its thumb must remain visibly distinct.

## Layout review

Use large spacing to accommodate the taller control scale. Expect a 20px form gap and card inset with 10px between field and label in Savings goal. Small cards use 16px. Compact items in Launch checklist use a 32px height, 12px gap and 10px inset.

- Sidebar links are 32px high at 33px intervals. Menus use 32px rows with 4px corners, 8px start padding, 8px gap and 4px block margins on dividers. Dialogs are 384px wide with 20px padding and gap. Tooltips use 12px/16px type and 8px corners.
- Check 24px pill badges with 6px gaps and 8px insets. Avatar diameter/initials pairs are 18/9, 24/11 and 32/14px. Choice marks are 16px with 3px checkbox corners, 6px radio and questionnaire dots and 8px between radio choices.

## Field fill

As an Amenus adaptation, mix 30% `--input` with 70% transparent for `--ui-field`. Check that the input and grouped amount in Savings goal share the same fill in both schemes.

## Additional Amenus adaptations

Use dark text on the bright red action and lighten its fill on hover and press. Darken light-scheme warning and success text on tinted backgrounds. Check all three states in Button and the status treatment in Build monitor.
