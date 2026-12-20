import type { CompiledProfileTokens as Tokens } from "#system/translate"

export function renderFieldProfile({
  field: { frame: f, restBorderColor, focusHalo },
  picker,
}: Tokens["components"]) {
  const framed =
    picker.frame.mode === "field"
      ? ":is(.ui-entry, .ui-field-group, .ui-picker)"
      : ":is(.ui-entry, .ui-field-group)"
  const edge = f.mode === "outer" ? "" : "inset "
  const focus =
    f.mode === "border"
      ? `border-color: ${f.focusBorderColor}; box-shadow: 0 0 0 var(--ui-field-ring) ${f.focusBorderColor}${focusHalo ? ", " + focusHalo : ""};`
      : `box-shadow: ${edge}0 0 0 ${f.strokeWidth} ${f.focusColor}${focusHalo ? ", " + focusHalo : ""};`
  const invalid =
    f.mode === "border"
      ? `border-color: var(--destructive); box-shadow: 0 0 0 var(--ui-field-ring) var(--ui-invalid-ring);`
      : `box-shadow: ${edge}0 0 0 ${f.strokeWidth} var(--destructive);`
  const pickerFocus =
    picker.frame.mode === "painted" && f.mode === "border"
      ? `box-shadow: 0 0 0 var(--ui-field-ring) ${f.focusBorderColor};`
      : focus
  const pickerInvalid =
    picker.frame.mode === "painted" && f.mode === "border"
      ? `box-shadow: 0 0 0 var(--ui-field-ring) var(--ui-invalid-ring);`
      : invalid
  return `
  .ui-field-text { font-size: var(--ui-field-text, var(--ui-text)); }
  .ui-composer .ui-field-text { --ui-field-text: var(--ui-chat-text); padding: 0; }
  @media (pointer: coarse) and (hover: none) {
    :is(input, textarea).ui-field-text:read-write {
      font-size: max(1rem, var(--ui-field-text, var(--ui-text)));
    }
  }
  .ui-field > .ui-field { height: 100%; }
  .ui-entry {
    padding-inline: var(--ui-field-gutter);
    &::placeholder { color: var(--ui-placeholder); }
  }
  .ui-field:has(> [data-align="inline-start"]) > input { padding-inline-start: var(--ui-field-gap); }
  .ui-field:has(> [data-align="inline-end"]) > input { padding-inline-end: var(--ui-field-gap); }
  :is(.ui-entry, .ui-field-group) {
    border-radius: var(--ui-field-radius);
    background-color: var(--ui-field);
  }
  ${framed} {
    outline: none;
    transition-property: border-color, background-color;
    transition-duration: var(--ui-feedback-duration);
    transition-timing-function: var(--ui-ease-feedback);
    ${
      f.mode === "border"
        ? `
    border: 1px solid ${restBorderColor ?? "var(--input)"};
    &.ui-control-default { border-width: ${f.borderWidth}; }
    box-shadow: none;
    &:hover:not(:disabled, :has(:disabled), :focus-within, [aria-invalid="true"], :has([aria-invalid="true"])) { border-color: ${f.hoverBorderColor}; }`
        : `
    border: 0 solid transparent;
    box-shadow: ${edge}0 0 0 ${f.strokeWidth} ${restBorderColor ?? "var(--input)"};
    &:where(:hover:not(:disabled, :has(:disabled))) { box-shadow: ${edge}0 0 0 ${f.strokeWidth} ${f.hoverColor}; }`
    }
  }
  ${framed} {
    &:focus-visible, &:has([data-slot="input-group-control"]:focus-visible):not(:has([popover] [data-slot="input-group-control"]:focus-visible)), &:has(> :focus-visible) { ${focus} }
    &[aria-invalid="true"], &:has([data-slot][aria-invalid="true"]):not(:has([popover] [data-slot][aria-invalid="true"])), &:has(> [aria-invalid="true"]) { ${invalid} }
  }
  ${
    picker.frame.mode !== "field"
      ? `
  .ui-picker {
    &:focus-visible, &:has(> :focus-visible) { ${pickerFocus} }
    &[aria-invalid="true"], &:has(> [aria-invalid="true"]) { ${pickerInvalid} }
  }`
      : ""
  }
  .ui-field:is([aria-invalid="true"], :has(> [aria-invalid="true"])):is(:focus-visible, :has(> :focus-visible)) {
    outline: var(--ui-focus-width) solid var(--ring);
    outline-offset: var(--ui-focus-offset);
  }
  .ui-toolbar .ui-field:not([aria-invalid="true"], :has([aria-invalid="true"])):is(:focus-visible, :has([data-slot="input-group-control"]:focus-visible):not(:has([popover] [data-slot="input-group-control"]:focus-visible))) {
    ${f.mode === "border" ? `box-shadow: inset 0 0 0 var(--ui-field-ring) ${f.focusBorderColor};` : focus}
  }
  `
}

export function renderPickerProfile(p: Tokens["components"]["picker"]) {
  const appearance = p.appearance ?? {}
  const placeholder = appearance.placeholder ?? "var(--ui-placeholder)"
  const frame = p.frame,
    layout = p.largeLayout,
    caret = p.caret
  const width =
    frame.mode === "painted"
      ? frame.strokeWidth
      : frame.mode === "border"
        ? frame.borderWidth
        : "0px"
  const foreground = frame.mode === "painted" ? frame.foreground : "var(--foreground)"
  return `
  :is(.ui-picker, [data-slot="native-select-wrapper"]).ui-control-lg:not(.ui-toolbar *) {
    ${
      layout.mode === "inset"
        ? `
    --picker-margin: ${layout.margin};
    --control-size: calc(var(--ui-control-lg) - 2 * var(--picker-margin));
    &:not(select) { margin-block: var(--picker-margin); }`
        : `
    --control-size: var(--ui-control-lg);
    margin-block: 0;`
    }
  }
  ${
    frame.mode === "painted"
      ? `
  :is(.ui-picker, [data-slot="native-select-wrapper"]):not(select) {
    position: relative;
    --picker-fill: ${frame.background};
    --picker-edge: ${frame.strokeColor};
    --picker-duration: var(--ui-feedback-duration);
    &:is(:hover, :active):not(:disabled, :has(> :disabled)) {
      --picker-fill: ${frame.hoverBackground};
      --picker-edge: ${frame.hoverStrokeColor};
      --picker-duration: ${frame.hoverDuration};
    }
    &::after {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
      box-shadow: 0 0 0 ${width} var(--picker-edge), var(--_picker-shadow);
      transition: box-shadow var(--picker-duration) var(--ui-ease-feedback);
    }
    &[data-slot="native-select-wrapper"]::after { inset: ${width}; border-radius: var(--ui-picker-radius); }
  }`
      : ""
  }
  .ui-picker {
    outline: none;
    border-radius: var(--ui-picker-radius);
    padding-inline: var(--ui-picker-gutter);
    gap: var(--ui-picker-gap);
    font-size: var(--ui-picker-text);
    color: ${foreground};
    &.ui-control-default { font-weight: var(--ui-medium); }
    &:not(.ui-control-default) { font-weight: ${appearance.alternateWeight ?? "var(--ui-weight)"}; }
    ${appearance.alternatePaddingBlock ? `&:is(.ui-control-sm, .ui-control-lg) { padding-block: ${appearance.alternatePaddingBlock}; }` : ""}
    ${appearance.textRendering ? `text-rendering: ${appearance.textRendering};` : ""}
    &[data-placeholder] { --muted-foreground: ${placeholder}; color: ${placeholder}; }
    ${
      frame.mode === "painted"
        ? `
    border: ${width} solid transparent;
    background: var(--picker-fill) padding-box;
    transition-property: background-color, border, color;
    transition-duration: var(--picker-duration);
    transition-timing-function: var(--ui-ease-feedback);
    &:hover { background-color: var(--picker-fill); }
    &:not(:focus-visible, [aria-invalid="true"]) { box-shadow: none; }`
        : `
    background: ${frame.background};
    &:hover:not(:disabled) { background-color: ${frame.hoverBackground}; }
    ${
      frame.mode === "border"
        ? `
    border: ${width} solid var(--input);
    transition-property: border-color, background-color;
    transition-duration: var(--ui-feedback-duration);
    transition-timing-function: var(--ui-ease-feedback);
    &:not(:focus-visible, [aria-invalid="true"]) { box-shadow: var(--control-shadow); }`
        : ""
    }`
    }
    ${
      caret.layout === "reserved"
        ? `
    &:not(.ui-control-default) { position: relative; }
    &:not(.ui-control-default) > .ui-picker-caret { position: absolute; }
    &:is(select, :not(.ui-control-default)) { padding-inline-end: calc(var(--ui-picker-gutter) + var(--ui-picker-caret-width) + var(--ui-picker-gap)); }`
        : `
    & > .ui-picker-caret { position: static; }
    &:is(select) { padding-inline-end: calc(var(--ui-picker-gutter) + var(--ui-field-icon) + var(--ui-picker-gap)); }`
    }
  }
  .ui-picker-caret {
    pointer-events: none;
    inset-inline-end: var(--ui-picker-gutter);
    color: ${caret.color};
    ${
      caret.layout === "reserved"
        ? `width: ${caret.width}; height: 100%;
    &[data-slot="native-select-icon"] { inset-inline-end: calc(var(--ui-picker-gutter) + ${width}); }`
        : "width: var(--ui-field-icon); height: var(--ui-field-icon);"
    }
  }
  `
}
