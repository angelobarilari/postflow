import ts from 'typescript';

type ImportContext = {
  isContracts: boolean;
  isSchema: boolean;
  isBackend: boolean;
};

export function architectureErrors(file: string, source: string): string[] {
  const name = file.replaceAll('\\', '/');
  const isContracts = name.startsWith('packages/contracts/src/');
  const context = {
    isContracts,
    isSchema: isContracts || name.includes('/schemas/'),
    isBackend: name.startsWith('backend/src/'),
  };
  const errors: string[] = [];
  const ast = ts.createSourceFile(name, source, ts.ScriptTarget.Latest, true);
  for (const node of ast.statements) {
    if (ts.isImportDeclaration(node)) {
      checkImport(node, context, errors);
      continue;
    }
    if (context.isSchema) checkSchemaExport(node, errors);
  }
  return errors.map((error) => `${name}: ${error}`);
}

function checkImport(
  node: ts.ImportDeclaration,
  { isContracts, isSchema, isBackend }: ImportContext,
  errors: string[],
): void {
  if (!ts.isStringLiteral(node.moduleSpecifier)) return;
  const dependency = node.moduleSpecifier.text;
  const isZod = dependency === 'zod';
  const isRelative = dependency.startsWith('.');
  if (isZod && !node.importClause?.isTypeOnly && !isSchema)
    errors.push('Runtime Zod imports belong in contracts or schemas/.');
  if (isContracts && !isZod && !isRelative)
    errors.push('Contracts must remain platform independent.');
  if (isBackend && dependency.includes('spikes'))
    errors.push('Backend must not depend on experiments.');
  if (isContracts && isRelative && dependency.split('/').includes('..'))
    errors.push('Contracts must not import outside their domain package.');
}

function checkSchemaExport(node: ts.Statement, errors: string[]): void {
  const isExported =
    ts.canHaveModifiers(node) &&
    ts.getModifiers(node)?.some(({ kind }) => kind === ts.SyntaxKind.ExportKeyword);
  if (!isExported) return;
  if (ts.isFunctionDeclaration(node) || ts.isClassDeclaration(node)) {
    errors.push('Schema modules must not export operational functions or classes.');
    return;
  }
  if (!ts.isVariableStatement(node)) return;
  for (const { initializer } of node.declarationList.declarations) {
    if (initializer && (ts.isArrowFunction(initializer) || ts.isFunctionExpression(initializer)))
      errors.push('Schema modules must not export operational function values.');
  }
}
