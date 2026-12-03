import ts from 'typescript';

export function architectureErrors(file: string, source: string): string[] {
  const name = file.replaceAll('\\', '/');
  const contracts = name.startsWith('packages/contracts/src/');
  const schema = contracts || name.includes('/schemas/');
  const errors: string[] = [];
  const ast = ts.createSourceFile(name, source, ts.ScriptTarget.Latest, true);
  for (const node of ast.statements) {
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
      const dependency = node.moduleSpecifier.text;
      if (dependency === 'zod' && !node.importClause?.isTypeOnly && !schema)
        errors.push('Runtime Zod imports belong in contracts or schemas/.');
      if (contracts && dependency !== 'zod' && !dependency.startsWith('.'))
        errors.push('Contracts must remain platform independent.');
      if (name.startsWith('backend/src/') && dependency.includes('spikes'))
        errors.push('Backend must not depend on experiments.');
      if (contracts && dependency.startsWith('.') && dependency.split('/').includes('..'))
        errors.push('Contracts must not import outside their domain package.');
    }
    if (schema && (ts.isFunctionDeclaration(node) || ts.isClassDeclaration(node))) {
      if (node.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword))
        errors.push('Schema modules must not export operational functions or classes.');
    }
    if (
      schema &&
      ts.isVariableStatement(node) &&
      node.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword)
    ) {
      for (const declaration of node.declarationList.declarations)
        if (
          declaration.initializer &&
          (ts.isArrowFunction(declaration.initializer) ||
            ts.isFunctionExpression(declaration.initializer))
        )
          errors.push('Schema modules must not export operational function values.');
    }
  }
  return errors.map((error) => `${name}: ${error}`);
}
