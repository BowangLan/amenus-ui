import { NativeSelect, NativeSelectOption } from "@amenus/ui/components/native-select"

import { applyDesignSystem, systems } from "./design-systems"

export function SystemPicker() {
  return (
    <NativeSelect
      aria-label="Design system"
      size="sm"
      className="shrink-0"
      defaultValue={document.documentElement.dataset.designSystem ?? "linear"}
      onChange={(event) => applyDesignSystem(event.currentTarget.value)}
    >
      {Object.entries(systems).map(([id, label]) => (
        <NativeSelectOption key={id} value={id}>
          {label}
        </NativeSelectOption>
      ))}
    </NativeSelect>
  )
}
