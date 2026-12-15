import ts from "typescript"

// Each catalog module contains several previews. Follow local demo functions and
// constants from each item, without attributing every import to every preview.
export function previewSources(source: string) {
  const file = ts.createSourceFile("catalog.tsx", source, ts.ScriptTarget.Latest, true)
  const locals = new Map<string, ts.Node>()
  const entries = new Map<string, ts.Node>()
  for (const statement of file.statements) {
    if (ts.isImportDeclaration(statement)) {
      const bindings = statement.importClause?.namedBindings
      if (bindings && ts.isNamedImports(bindings)) {
        for (const binding of bindings.elements) locals.set(binding.name.text, statement)
      }
    }
    if (ts.isFunctionDeclaration(statement) && statement.name)
      locals.set(statement.name.text, statement)
    if (!ts.isVariableStatement(statement)) continue
    for (const decl of statement.declarationList.declarations) {
      locals.set(decl.name.getText(), decl)
      if (
        !decl.initializer ||
        !ts.isArrayLiteralExpression(decl.initializer) ||
        !decl.name.getText().endsWith("Items")
      )
        continue
      for (const item of decl.initializer.elements) {
        if (!ts.isObjectLiteralExpression(item)) continue
        const id = item.properties.find((prop) => prop.name?.getText() === "id")
        if (id && ts.isPropertyAssignment(id) && ts.isStringLiteral(id.initializer))
          entries.set(id.initializer.text, item)
      }
    }
  }
  return [...entries].map(([id, item]) => {
    const nodes = new Set([item])
    function visit(node: ts.Node) {
      if (ts.isIdentifier(node)) {
        const local = locals.get(node.text)
        if (local) nodes.add(local)
      }
      if (!ts.isImportDeclaration(node)) node.forEachChild(visit)
    }
    for (const node of nodes) visit(node)
    return [id, [...nodes].map((node) => node.getText()).join("\n")] as const
  })
}
