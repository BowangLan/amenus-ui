import type { BoxRect } from "./types"

export interface MeasurementLabel {
  key: string
  text: string
  color: string
  opacity: number
  kind: "size" | "distance" | "spacing" | "relative"
  // Anchor stays on the measured interval even when the label has to move.
  anchorX: number
  anchorY: number
  x: number
  y: number
}

const clearance = 4

// Find the closest free center. A displaced label either touches a clearance
// boundary or keeps its preferred coordinate on each axis.
export function placeMeasurements(
  labels: MeasurementLabel[],
  width: number,
  height: number,
  target: BoxRect,
) {
  const occupied: BoxRect[] = []
  return labels.map((label) => {
    const w = Math.max(22, label.text.length * 6.5 + 10)
    const h = 15
    const clampX = (x: number) => Math.max(w / 2 + 3, Math.min(width - w / 2 - 3, x))
    const clampY = (y: number) => Math.max(42 + h / 2, Math.min(height - h / 2 - 3, y))
    const x = clampX(label.x)
    const y = clampY(label.y)
    const xs = new Set([x])
    const ys = new Set([y])
    const obstacles = label.kind === "relative" ? occupied : [...occupied, target]
    const bounds = obstacles.map((box) => {
      const left = box.x - clearance - w / 2
      const right = box.x + box.width + clearance + w / 2
      const top = box.y - clearance - h / 2
      const bottom = box.y + box.height + clearance + h / 2
      xs.add(clampX(left))
      xs.add(clampX(right))
      ys.add(clampY(top))
      ys.add(clampY(bottom))
      return { left, right, top, bottom }
    })
    let best = Infinity
    let cx = x
    let cy = y
    for (const px of xs) {
      for (const py of ys) {
        const distance = (px - x) ** 2 + (py - y) ** 2
        if (distance >= best) continue
        let score = distance
        for (const [i, b] of bounds.entries()) {
          if (px <= b.left || px >= b.right || py <= b.top || py >= b.bottom) continue
          // At high zoom the specimen can fill the canvas. Keep labels apart
          // even if the only available space is over the specimen.
          score = i === occupied.length ? distance + width ** 2 + height ** 2 : Infinity
          break
        }
        if (score < best) {
          best = score
          cx = px
          cy = py
        }
      }
    }
    occupied.push({ x: cx - w / 2, y: cy - h / 2, width: w, height: h })
    return { ...label, x: cx, y: cy, width: w, height: h }
  })
}
