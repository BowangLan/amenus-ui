import { existsSync, readdirSync, readFileSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"

export type IndexedProblem = {
  id: string
  file: string
  title: string
}

export type IndexedPattern = {
  id: string
  problemId: string
  file: string
}

export type IndexedPrinciple = {
  id: string
  file: string
}

export type PatternKnowledge = {
  rootDir: string
  problems: Map<string, IndexedProblem>
  patterns: Map<string, IndexedPattern>
  principles: Map<string, IndexedPrinciple>
}

const DEFAULT_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..")

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

export function indexPatternKnowledge(rootDir: string = DEFAULT_ROOT): PatternKnowledge {
  const patternsDir = join(rootDir, "docs/patterns")
  const problems = new Map<string, IndexedProblem>()
  const patterns = new Map<string, IndexedPattern>()
  const principles = new Map<string, IndexedPrinciple>()

  if (!existsSync(patternsDir)) {
    return { rootDir, problems, patterns, principles }
  }

  const files = readdirSync(patternsDir)
    .filter((name) => name.endsWith(".md") && name !== "README.md")
    .sort()

  for (const filename of files) {
    const relativePath = `docs/patterns/${filename}`
    const source = readFileSync(join(patternsDir, filename), "utf8")

    if (filename === "principles.md") {
      for (const match of source.matchAll(/`(principle\.[a-z0-9-]+)`/g)) {
        const id = match[1]
        if (id && !principles.has(id)) {
          principles.set(id, { id, file: relativePath })
        }
      }
      continue
    }

    const titleMatch = source.match(/^#\s+(.+)$/m)
    const problemMatches = [...source.matchAll(/\*\*Problem\*\*\s+`([a-z0-9-]+\.[a-z0-9-]+)`/g)]
    if (problemMatches.length === 0) continue

    for (const match of problemMatches) {
      const problemId = match[1]
      if (!problemId) continue
      if (!problems.has(problemId)) {
        problems.set(problemId, {
          id: problemId,
          file: relativePath,
          title: titleMatch?.[1]?.trim() ?? problemId,
        })
      }

      const patternRe = new RegExp("`(" + escapeRegex(problemId) + "\\.[a-z0-9-]+)`", "g")
      for (const patMatch of source.matchAll(patternRe)) {
        const patternId = patMatch[1]
        if (patternId && !patterns.has(patternId)) {
          patterns.set(patternId, {
            id: patternId,
            problemId,
            file: relativePath,
          })
        }
      }
    }
  }

  return { rootDir, problems, patterns, principles }
}

export function hasKnownReference(knowledge: PatternKnowledge, id: string): boolean {
  return knowledge.patterns.has(id) || knowledge.principles.has(id)
}
