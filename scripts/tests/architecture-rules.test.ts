import { test } from 'node:test';
import assert from 'node:assert/strict';
import { architectureErrors } from '../quality/architecture-rules.ts';

test('rejects runtime schemas in operations while allowing imported validators', () => {
  const file = 'backend/src/features/usage/reserve.ts';
  assert.equal(
    architectureErrors(file, "import { z } from 'zod'; const schema = z.string();").length,
    1,
  );
  assert.deepEqual(
    architectureErrors(
      file,
      "import { usageSchema } from './schemas/usage.ts'; usageSchema.parse(input);",
    ),
    [],
  );
  assert.deepEqual(architectureErrors(file, "import type { z } from 'zod';"), []);
});
test('schema modules allow validators and private factories but reject exported operations', () => {
  const file = 'backend/src/features/usage/schemas/usage.ts';
  assert.deepEqual(
    architectureErrors(
      file,
      "import { z } from 'zod'; const text = () => z.string(); export const schema = text();",
    ),
    [],
  );
  assert.equal(architectureErrors(file, 'export function save() {}').length, 1);
  assert.equal(architectureErrors(file, 'export const save = async () => {};').length, 1);
});
test('contracts and backend reject reverse platform dependencies', () => {
  assert.equal(
    architectureErrors('packages/contracts/src/brands.ts', "import fs from 'node:fs';").length,
    1,
  );
  assert.equal(
    architectureErrors('backend/src/cli.ts', "import { app } from '../../../spikes/app.ts';")
      .length,
    1,
  );
  assert.deepEqual(
    architectureErrors('packages/contracts/src/brands.ts', "import { z } from 'zod';"),
    [],
  );
});

test('preserves normalized file names and ordered diagnostics across rule groups', () => {
  assert.deepEqual(
    architectureErrors(
      'packages\\contracts\\src\\example.ts',
      "import fs from 'node:fs'; import { value } from '../outside.ts'; export class Service {} export function save() {}",
    ),
    [
      'packages/contracts/src/example.ts: Contracts must remain platform independent.',
      'packages/contracts/src/example.ts: Contracts must not import outside their domain package.',
      'packages/contracts/src/example.ts: Schema modules must not export operational functions or classes.',
      'packages/contracts/src/example.ts: Schema modules must not export operational functions or classes.',
    ],
  );
});

test('checks every exported function value while allowing private operations and exported types', () => {
  const file = 'backend/src/features/contents/schemas/example.ts';
  assert.deepEqual(
    architectureErrors(
      file,
      'function helper() {} class Private {} export type Context = {}; export const count = 1, save = () => {}, read = function () {};',
    ),
    [
      `${file}: Schema modules must not export operational function values.`,
      `${file}: Schema modules must not export operational function values.`,
    ],
  );
});
