import type { ComponentProps } from "react"

type SegmentMapProps = Omit<ComponentProps<"div">, "children" | "role"> & {
  "aria-label": string
  /** Ordered strengths in [0, 1]. Zero denotes a missing segment. */
  values: readonly number[]
  variant?: "discrete" | "intensity" | "spaced"
  segmentTitle?: (value: number, index: number) => string
}

function SegmentMap({ values, variant = "discrete", segmentTitle, ...props }: SegmentMapProps) {
  return (
    // An ordered set of DOM marks forms a single accessible image.
    // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
    <div {...props} data-slot="segment-map" role="img" data-variant={variant}>
      {values.map((value, index) => {
        const strength = Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0
        const opacity =
          variant === "intensity" ? strength : strength === 1 ? 1 : strength > 0 ? 0.5 : 0
        return (
          <span
            key={index}
            data-slot="segment"
            aria-hidden="true"
            title={segmentTitle?.(strength, index)}
            style={{ opacity: variant === "spaced" && opacity === 0 ? 0.16 : opacity }}
          />
        )
      })}
    </div>
  )
}

export { SegmentMap, type SegmentMapProps }
