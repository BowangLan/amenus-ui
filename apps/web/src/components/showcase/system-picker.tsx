import { NativeSelect, NativeSelectOption } from "@amenus/ui/components/native-select"

import { applyDesignSystem, systems } from "./design-systems"

export function SystemPicker({ onChange }: { onChange?: (id: string) => void }) {
  return (
    <NativeSelect
      aria-label="Design system"
      className="shrink-0"
      defaultValue={document.documentElement.dataset.designSystem ?? "linear"}
      onChange={(event) => {
        applyDesignSystem(event.currentTarget.value)
        onChange?.(event.currentTarget.value)
      }}
    >
      {document.documentElement.dataset.designSystem === "neutral" && (
        <NativeSelectOption value="neutral">Neutral base</NativeSelectOption>
      )}
      {Object.entries(systems).map(([id, label]) => (
        <NativeSelectOption key={id} value={id}>
          {label}
        </NativeSelectOption>
      ))}
    </NativeSelect>
  )
}
