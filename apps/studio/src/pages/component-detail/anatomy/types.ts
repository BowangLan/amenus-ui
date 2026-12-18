import type { ComponentPartInfo } from "../../../../index-component-meta"

export interface BoxRect {
  x: number
  y: number
  width: number
  height: number
}

export interface BoxSides {
  top: number
  right: number
  bottom: number
  left: number
}

export interface GapBand {
  axis: "x" | "y"
  x: number
  y: number
  width: number
  height: number
  value: number
}

export interface DistanceBracket {
  axis: "x" | "y"
  x1: number
  y1: number
  x2: number
  y2: number
  value: number
  label: string
}

export interface ElementGeometry {
  zoom: number
  rect: BoxRect
  cssSize: { width: number; height: number }
  contentRect: BoxRect
  cssContentSize: { width: number; height: number }
  padding: BoxSides
  margin: BoxSides
  border: BoxSides
  borderRadii: { tl: number; tr: number; br: number; bl: number }
  gap: { row: number; column: number }
  gapBands: GapBand[]
  parentRect: BoxRect | null
  distances: DistanceBracket[]
  borderRadius: string
  display: string
  fontSize: string
  lineHeight: string
  fontWeight: string
  fontFamily: string
  color: string
  backgroundColor: string
  borderColor: string
  boxShadow: string
}

export interface ContrastInfo {
  ratio: number
  grade: "AAA" | "AA" | "AA Large" | "Fail"
  fg: string
  bg: string
}

export interface RelativeMeasurement {
  targetRect: BoxRect
  targetLabel: string
  calipers: DistanceBracket[]
  guides: { x1: number; y1: number; x2: number; y2: number }[]
}

export interface TokenTraceStep {
  token: string
  declared: string
  computed: string
  neutralDeclared?: string
  layer: "local" | "role" | "token" | "theme" | "css"
  isColor: boolean
  inImpact: boolean
}

export interface PropertyTrace {
  property: string
  category: "Sizing" | "Spacing" | "Color" | "Radius & Border" | "Typography" | "Effects"
  selector: string
  rawValue: string
  computedValue: string
  isColor: boolean
  tokens: TokenTraceStep[][]
}

export interface LocalVarOverride {
  name: string
  selector: string
  declared: string
  computed: string
  isColor: boolean
  chain: TokenTraceStep[]
}

export type CanvasHighlightTarget =
  | { kind: "padding"; sides: ("top" | "right" | "bottom" | "left")[] }
  | { kind: "gap"; axes: ("row" | "column")[] }
  | { kind: "size"; axes: ("width" | "height")[] }
  | { kind: "radius"; corners: ("tl" | "tr" | "br" | "bl")[] }
  | { kind: "border"; sides: ("top" | "right" | "bottom" | "left")[] }
  | { kind: "type" }

export interface MetricValueSlot {
  key: string
  label: string
  value: string
  sourceId: string
  colorIndex: number
  canvasTarget?: CanvasHighlightTarget
}

export interface MetricSource {
  id: string
  appliesTo: string[]
  colorIndex: number
  kind: "token" | "formula" | "rule" | "auto"
  label: string
  token?: string
  detail?: string
  canvasTarget?: CanvasHighlightTarget
}

export interface OverviewMetric {
  id:
    | "size"
    | "padding"
    | "gap"
    | "radius"
    | "type"
    | "border"
    | "background"
    | "shadow"
    | "position"
  label: string
  value: string
  accent: "blue" | "emerald" | "orange" | "neutral"
  slots: MetricValueSlot[]
  sources: MetricSource[]
  relatedProperties: string[]
}

export interface ElementInspection {
  tagName: string
  slot: string | null
  partName: string | null
  hooks: string[]
  classes: string[]
  geometry: ElementGeometry
  contrast: ContrastInfo | null
  metrics: OverviewMetric[]
  propertyTraces: PropertyTrace[]
  localOverrides: LocalVarOverride[]
  ancestors: { label: string; slot: string | null; element: Element }[]
}

export interface AnatomyPartSpec {
  label: string
  value: string
  token?: string
  isColor?: boolean
}

export interface DiscoveredPart {
  id: string
  index: number
  element: Element
  name: string
  kind: "component" | "text" | "icon"
  slot: string | null
  hooks: string[]
  rect: BoxRect
  specs: AnatomyPartSpec[]
  metaPart?: ComponentPartInfo
}

export interface CalloutLayout {
  id: string
  index: number
  side: "top" | "bottom" | "left" | "right"
  badgeX: number
  badgeY: number
  anchorX: number
  anchorY: number
  elbowX?: number
  elbowY?: number
}

export interface IndexedRule {
  selector: string
  media: string | null
  order: number
  declarations: { prop: string; value: string; important: boolean }[]
}

export interface StylesheetIndex {
  sheetCount: number
  byClass: Map<string, IndexedRule[]>
  bySlot: Map<string, IndexedRule[]>
  byTag: Map<string, IndexedRule[]>
  general: IndexedRule[]
}
