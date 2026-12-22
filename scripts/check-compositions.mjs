import { statSync } from "node:fs"
import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import {
  checkCompositionPair,
  discoverCompositionFiles,
  formatDiagnostics,
  formatGaps,
  indexPatternKnowledge,
  verifyCatalogAgainstKnowledge,
} from "../packages/ui/src/composition/index.ts"

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const args = process.argv.slice(2)
const jsonOutput = args.includes("--json")
const targets = args.filter((arg) => !arg.startsWith("--"))

const knowledge = indexPatternKnowledge(rootDir)
const catalogErrors = verifyCatalogAgainstKnowledge(knowledge)

const uiFiles = []
if (targets.length === 0) {
  uiFiles.push(...discoverCompositionFiles(rootDir))
} else {
  for (const target of targets) {
    const abs = resolve(process.cwd(), target)
    const stat = statSync(abs)
    if (stat.isDirectory()) {
      uiFiles.push(...discoverCompositionFiles(abs))
    } else {
      uiFiles.push(abs)
    }
  }
}

const results = uiFiles.map((uiPath) => checkCompositionPair({ uiPath, knowledge, rootDir }))
const allDiagnostics = results.flatMap((r) => r.diagnostics)
const allGaps = results.flatMap((r) => r.gaps)
const ok = catalogErrors.length === 0 && allDiagnostics.length === 0

if (jsonOutput) {
  console.log(
    JSON.stringify(
      {
        ok,
        catalogErrors,
        checkedFiles: uiFiles.length,
        gapCount: allGaps.length,
        gaps: allGaps,
        knowledge: {
          problems: knowledge.problems.size,
          patterns: knowledge.patterns.size,
          principles: knowledge.principles.size,
        },
        results,
      },
      null,
      2,
    ),
  )
} else {
  if (catalogErrors.length > 0) {
    console.error("Catalog/knowledge sync errors:")
    for (const err of catalogErrors) console.error(`  - ${err}`)
  }
  if (allDiagnostics.length > 0) {
    console.error(formatDiagnostics(allDiagnostics))
  }
  if (ok) {
    console.log(
      `Composition checks passed (${uiFiles.length} pair${uiFiles.length === 1 ? "" : "s"}, ${allGaps.length} gap${allGaps.length === 1 ? "" : "s"}, ${knowledge.problems.size} problems, ${knowledge.patterns.size} patterns, ${knowledge.principles.size} principles indexed).`,
    )
  }
  if (allGaps.length > 0) {
    console.log(`Pattern gaps (${allGaps.length}):\n${formatGaps(allGaps)}`)
  }
}

if (!ok) process.exit(1)
