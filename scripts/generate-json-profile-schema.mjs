import { writeFile } from "node:fs/promises"
import { format } from "oxfmt"
import { generateJsonSchema } from "../packages/ui/src/system/schema.ts"

const target = new URL("../packages/ui/src/system/profile.schema.json", import.meta.url)
const { code, errors } = await format(target.pathname, JSON.stringify(generateJsonSchema()))
if (errors.length) throw new Error(errors.map((error) => error.message).join("\n"))
await writeFile(target, code)
