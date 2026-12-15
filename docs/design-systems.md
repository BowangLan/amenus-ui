# Design system profiles

The same component tree can run with either profile. Import `@amenus/ui/globals.css` once in the application's Tailwind entry point. Set the profile on the document so popups portaled to `body` inherit the same system.

```ts
document.documentElement.dataset.designSystem = "chatgpt"
document.documentElement.classList.toggle("dark", true)
```

Set `document.documentElement.dataset.designSystem` to `"linear"` or remove the attribute for Linear. The `html.dark` class controls the color scheme independently. Applications can render both attributes on the server. Only the docs picker saves the profile in `localStorage["amenus.designSystem"]`. Switching profiles leaves focusable elements, form values, and React state mounted.

## Author a component

Choose the meaning, emphasis, and size independently. Omit `intent` when the surrounding surface should decide the default action. For example, ChatGPT uses a neutral solid button in a toolbar and an accent solid button for submission in a composer.

```tsx
<Button variant="solid">Continue</Button>
<Button variant="outline" intent="danger">Remove</Button>
<Badge variant="soft" intent="warning">Needs review</Badge>
<Input size="sm" aria-label="Email" />
<Button size="sm" iconOnly aria-label="Invite"><Plus /></Button>
```

| Decision     | Component API                                                                                                                | Effect                                                                                                                                                                                               |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Intent       | `Button.intent`, `Badge.intent`, `Alert.intent`, `Toggle.intent`, `ToggleGroup.intent`                                       | `neutral`, `accent`, `success`, `warning`, or `danger` selects the color family for ink, fill, and interaction states. A nested action resolves its own intent.                                      |
| Emphasis     | `Button.variant`, `Badge.variant`                                                                                            | `solid`, `soft`, `outline`, `ghost`, and `link` determine which parts of that family are visible. The older `default`, `secondary`, and `destructive` spellings map to solid, soft, and soft danger. |
| Density      | `Button.size`, `Toggle.size`, `ToggleGroup.size`, `Input.size`, `InputGroup.size`, `SelectTrigger.size`, `NativeSelect.size` | `xs`, `sm`, `default`, and `lg` line up within a row. A numeric `Input.size` retains the native HTML meaning.                                                                                        |
| Icon action  | `Button.iconOnly`, `Toggle.iconOnly`, `ToggleGroup.iconOnly`                                                                 | The hit area is square. Provide an accessible label. The older `Button.size="icon-sm"` and related spellings still work.                                                                             |
| Conversation | `Bubble.variant`, `InputGroup.variant`                                                                                       | `incoming` allows a full-width reply or a contained bubble. `outgoing` defaults to end alignment. `composer` coordinates field text, padding, submit action, and focus.                              |

## Where decisions live

1. **Palette.** [Token files](../packages/ui/src/styles/tokens) define values such as `--primary`, `--popover`, and `--foreground` for both color schemes.
2. **Profile.** [Linear](../packages/ui/src/styles/systems/linear.css) and [ChatGPT](../packages/ui/src/styles/systems/chatgpt.css) assign roles and supply component rules. For example, `--ui-control` aligns controls, `--ui-control-gutter` sets label breathing room, and `--ui-action` selects the default solid fill. A menu can share the control rhythm through `--ui-menu-row` while its panel has its own elevation. The ChatGPT composer derives `--ui-composer-radius` from half the control height plus the outer gutter.
3. **Shared recipes.** [Foundation variants](../packages/ui/src/lib/foundation.ts) translate props into classes with Class Variance Authority. [Component CSS](../packages/ui/src/styles/recipes.css) resolves them against the profile. For example, `overlayVariants({ surface: "list" })` shares menu elevation and motion while leaving padding to the scrolling list. A profile can style a part such as `[data-slot="switch-thumb"]` and states such as `[data-checked]`, `:focus-visible`, or `[aria-expanded="true"]` directly.
4. **Components.** React and Base UI own structure, behavior, and accessibility. Use a shared role for a decision that travels across components. Keep a local detail such as the switch thumb's travel calculation in its recipe. Put profile rules in `@layer components` so caller utilities can override them.

## Add a profile

Load a stylesheet after the package stylesheet. The base roles on `:root` provide defaults. Rules scoped to a named profile only run when selected. This example changes control geometry and gives outlined actions a hover cue.

```css
:root[data-design-system="studio"] {
  --ui-control: 42px;
  --ui-control-radius: 4px;
}

@layer components {
  :root[data-design-system="studio"] .ui-button.ui-outline:hover {
    text-decoration: underline;
  }
}
```

Set `document.documentElement.dataset.designSystem = "studio"`. For a full profile, define the palette, size scale, typography, action states, navigation, and overlays together. To offer it in this repo's picker, add `systems.studio` in [the docs profile list](../apps/web/src/components/showcase/design-systems.ts). Component code never needs a profile-name check.

## Verify a match

Run `pnpm --filter @amenus/docs test:systems` with Chrome installed or `CHROME_PATH` set to a Chromium executable. The test uses the built docs locally. It checks computed styles, a portaled menu, size alignment, persistence, interaction state, and a third CSS-only profile. Try the same draft in both profiles at `/components/message` and compare `/components/button` and `/components/tabs`.

The references are _Issues › Assigned.mhtml_ and _Evaluate Personal Website.mhtml_. The latter used `html[data-appearance-preset="codex"][data-theme="dark"]`. Its CSS sets `--thread-content-max-width` to `48rem`. The narrower rendered width in the saved layout depends on available space. The profiles use archived styles and computed measurements where available. Missing runtime values, unseen states, and components absent from a capture require extrapolation. The tests check selected properties, not whole-page screenshot equality.
