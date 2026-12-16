import { NativeSelect, NativeSelectOption } from "@amenus/ui/components/native-select"

import { applyDesignSystem, systems } from "./design-systems"

export function SystemPicker({ onChange }: { onChange?: (id: string) => void }) {
  return (
    <NativeSelect
      aria-label="Design system"
      className="max-w-full shrink-0"
      defaultValue={document.documentElement.dataset.designSystem ?? "neutral"}
      onChange={(event) => {
        applyDesignSystem(event.currentTarget.value)
        onChange?.(event.currentTarget.value)
      }}
    >
      {Object.entries(systems).map(([id, label]) => (
        <NativeSelectOption key={id} value={id}>
          {id === "neutral" ? "Neutral" : label}
        </NativeSelectOption>
      ))}
    </NativeSelect>
  )
}
