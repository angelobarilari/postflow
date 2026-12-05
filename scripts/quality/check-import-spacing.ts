import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = fileURLToPath(new URL('../../', import.meta.url));
const args = process.argv.slice(2);
const write = args.includes('--write');
const requested = args.filter((arg) => arg !== '--write');
const files = requested.length
  ? requested
  : execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z'], {
      cwd: root,
      encoding: 'utf8',
    }).split('\0');
let failures = 0;
// Git's cached list still includes files deleted or moved in the working tree.
for (const file of new Set(
  files.filter(
    (file) =>
      /\.(?:ts|mjs)$/.test(file) && (requested.length > 0 || existsSync(resolve(root, file))),
  ),
)) {
  const path = resolve(root, file);
  const source = readFileSync(path, 'utf8');
  const lines = source.split('\n');
  const insertions = missingImportSpacing(file, source);
  if (!write)
    for (const line of insertions)
      console.error(`${file}:${line + 1}: Add a blank line after imports.`);
  if (insertions.length && write) {
    for (const line of insertions.reverse()) lines.splice(line, 0, '');
    writeFileSync(path, lines.join('\n'));
  }
  failures += insertions.length;
}
if (failures && !write) process.exitCode = 1;
else
  console.log(write ? `Fixed ${failures} import spacing violations.` : 'Import spacing validated.');

function missingImportSpacing(file: string, source: string): number[] {
  const ast = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
  const lines = source.split('\n');
  const insertions: number[] = [];
  for (let index = 0; index < ast.statements.length - 1; index++) {
    const statement = ast.statements[index]!;
    if (!ts.isImportDeclaration(statement) || ts.isImportDeclaration(ast.statements[index + 1]!))
      continue;
    const line = ast.getLineAndCharacterOfPosition(statement.end).line;
    if (lines[line + 1]?.trim() === '') continue;
    insertions.push(line + 1);
  }
  return insertions;
}
