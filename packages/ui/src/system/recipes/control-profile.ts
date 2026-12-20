import { controlSizeMetrics } from "#system/policies"
import type { CompiledProfileTokens as Tokens } from "#system/translate"

export const controlSteps = ["xs", "sm", "default", "lg"] as const
const intentNames = {
  solid: "intent",
  ink: "intent-ink",
  onSolid: "on-intent",
  hover: "intent-hover",
  pressed: "intent-pressed",
  tint: "intent-tint",
  highlight: "intent-highlight",
  border: "intent-border",
} as const
export function renderControlProfile({
  components: { button },
  intent,
  compactField,
  compactToggle,
  controlSizeAppearance,
}: Tokens) {
  const decl = (name: string, value?: string) => (value === undefined ? "" : `${name}: ${value};`)
  const ramps = Object.entries(intent)
    .map(
      ([name, ramp]) => `.ui-${name} {
    ${Object.entries(ramp)
      .map(([key, value]) => `--${intentNames[key as keyof typeof intentNames]}: ${value};`)
      .join("\n    ")}
  }`,
    )
    .join("\n")

  const metrics = controlSteps
    .map((size) => {
      const m = controlSizeMetrics[size]
      const v = controlSizeAppearance?.[size]
      const inset =
        button.iconInset.mode === "asymmetric" ? (button.iconInset[size] ?? m.gutter) : m.gutter
      const compactFieldRadii =
        size === "sm" && compactField
          ? `
    --ui-picker-radius: var(--_compact-field-radius);
    --ui-field-radius: var(--_compact-field-radius);`
          : ""
      const compactToggleRadius =
        size === "sm" && compactToggle
          ? `\n  .ui-toggle.ui-control-sm { --ui-toggle-radius: var(--_compact-toggle-radius); }`
          : ""
      return `
  .ui-control-${size} {
    --control-size: var(--ui-control${size === "default" ? "" : "-" + size});
    ${decl("--ui-control-gutter", v?.gutter)}
    ${decl("--ui-control-gap", v?.gap)}
    ${decl("--ui-control-text", v?.controlText)}
    ${decl("--control-radius", v?.controlRadius)}
    ${decl("--ui-action-radius", v?.radius)}
    ${decl("--ui-picker-radius", v?.radius)}
    ${decl("--ui-field-radius", v?.radius)}
    --control-icon: var(--ui-icon${size === "xs" ? "-sm" : size === "lg" ? "-lg" : ""});
  }
  .ui-button.ui-control-${size} {
    --ui-control-gutter: ${v?.button?.gutter ?? v?.gutter ?? m.gutter};
    ${decl("--control-radius", v?.button?.radius ?? v?.controlRadius)}
    &:not(.ui-control-icon) {
      --ui-control-gap: ${v?.button?.gap ?? v?.gap ?? m.gap};
      --ui-control-text: ${v?.button?.text ?? v?.controlText ?? m.fontSize};
      --control-icon: ${v?.button?.icon ?? m.labeledIcon};
      &:has(> [data-icon="inline-start"]) { padding-inline-start: ${inset}; }
      &:has(> [data-icon="inline-end"]) { padding-inline-end: ${inset}; }
    }
  }
  :is(.ui-field, [data-slot="native-select-wrapper"]).ui-control-${size}:not([data-slot="input-group-control"]) {${compactFieldRadii}
    --ui-field-gutter: ${v?.field?.gutter ?? m.fieldGutter};
    --ui-field-gap: ${v?.field?.gap ?? "var(--_control-gap)"};
    --ui-field-text: ${v?.field?.text ?? m.fieldText};
    ${decl("--ui-field-icon", v?.field?.icon)}
    ${decl("--ui-field-radius", v?.field?.radius)}
    ${decl("--ui-picker-radius", v?.field?.radius)}
    --ui-picker-gutter: ${v?.field?.gutter ?? m.pickerGutter};
    --ui-picker-gap: ${v?.field?.pickerGap ?? m.pickerGap};
    --ui-picker-text: ${v?.field?.pickerText ?? m.pickerText};
  }${compactToggleRadius}`
    })
    .join("\n")

  return `
  :where(.ui-button, .ui-badge, .ui-alert, .ui-toggle, .ui-tab, .ui-picker) {
    ${Object.values(intentNames)
      .map((name) => `--${name}: initial;`)
      .join("\n    ")}
  }
  ${ramps}
  .ui-toolbar {
    --control-size: var(--ui-control);
    --toolbar-control-height: var(--control-size);
    --ui-focus-offset: calc(-1 * var(--ui-focus-width));
  }
  .ui-button, .ui-field {
    --control-size: var(--ui-control);
    --control-height: var(--toolbar-control-height, var(--control-size));
    --control-icon: var(--ui-icon);
    height: var(--control-height);
  }
  ${metrics}
  .ui-composer > :where(.ui-button, .ui-field):not(.ui-control-xs, .ui-control-sm, .ui-control-lg) {
    --control-height: inherit;
  }
  .ui-control-icon { width: var(--control-height); padding-inline: 0; }
  .ui-button { --control-radius: var(--ui-action-radius); }
  .ui-button:where([data-slot="pagination-link"], [data-slot="calendar"] nav *, .ui-toolbar :not(.ui-solid)) { --control-radius: var(--ui-navigation-radius); }
  .ui-button:where([aria-pressed]) { --control-radius: var(--ui-toggle-radius); }
  :where(.ui-button-group) > .ui-button { --control-radius: var(--ui-button-group-radius); }
  .ui-button:where([data-slot="dropdown-menu-trigger"], [data-slot="popover-trigger"], [aria-haspopup="menu"]) { --control-radius: var(--ui-popup-trigger-radius); }
  .ui-button:where([data-slot="combobox-trigger"], [aria-haspopup="listbox"]) { --control-radius: var(--ui-picker-radius); }
  :where(.ui-field-group) .ui-button { --control-radius: var(--ui-field-radius); }
  .ui-button.ui-radius-action { --control-radius: var(--ui-action-radius); }
  .ui-button.ui-radius-picker { --control-radius: var(--ui-picker-radius); }
  `
}
