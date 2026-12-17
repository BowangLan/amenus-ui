import { useEffect, useLayoutEffect, useState } from "react"
import { NativeSelect, NativeSelectOption } from "@amenus/ui/components/native-select"

import { applyDesignSystem, systems } from "./design-systems"

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect

export function SystemPicker({
  initialSystem = "neutral",
  onChange,
}: {
  initialSystem?: string
  onChange?: (id: string) => void
}) {
  const [value, setValue] = useState(initialSystem)

  useIsomorphicLayoutEffect(() => {
    const active = document.documentElement.dataset.designSystem ?? "neutral"
    setValue((prev) => (prev === active ? prev : active))
  }, [])

  return (
    <NativeSelect
      aria-label="Design system"
      className="max-w-full shrink-0"
      value={value}
      onChange={(event) => {
        const next = event.currentTarget.value
        setValue(next)
        applyDesignSystem(next)
        onChange?.(next)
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
