import { useId, useState, type ReactNode } from "react"

export function PreviewGrid({ children, min = "16rem" }: { children: ReactNode; min?: string }) {
  return (
    <div
      className="grid min-w-0 items-start gap-x-6 gap-y-8"
      style={{ gridTemplateColumns: `repeat(auto-fit,minmax(min(100%,${min}),1fr))` }}
    >
      {children}
    </div>
  )
}

export function PreviewCell({ label, children }: { label: string; children: ReactNode }) {
  const id = useId()
  return (
    <div role="group" aria-labelledby={id} className="min-w-0">
      <div id={id} className="text-muted-foreground mb-3 border-b pb-2 font-mono text-xs">
        {label}
      </div>
      {children}
    </div>
  )
}

export function PreviewOptions<const T extends string>({
  label,
  options,
  children,
}: {
  label: string
  options: readonly T[]
  children: (option: T) => ReactNode
}) {
  const name = useId()
  const [selected, setSelected] = useState(options[0])
  const value = selected !== undefined && options.includes(selected) ? selected : options[0]
  if (value === undefined) return null

  return (
    <div className="min-w-0">
      <div
        role="radiogroup"
        aria-label={label}
        className="mb-4 flex flex-wrap items-center gap-1 text-xs"
      >
        <span className="text-muted-foreground me-2 font-medium">{label}</span>
        {options.map((option) => (
          <label
            key={option}
            className="has-checked:bg-secondary has-checked:text-secondary-foreground hover:bg-muted has-focus-visible:ring-ring cursor-pointer rounded-md px-2.5 py-1.5 has-focus-visible:ring-2"
          >
            <input
              className="sr-only"
              type="radio"
              name={name}
              checked={value === option}
              onChange={() => setSelected(option)}
            />
            {option}
          </label>
        ))}
      </div>
      {children(value)}
    </div>
  )
}
