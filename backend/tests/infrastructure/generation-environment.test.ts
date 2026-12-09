import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';

test('service Groq configuration takes precedence over the legacy file and respects process overrides', async () => {
  const root = await mkdtemp(join(tmpdir(), 'postflow-env-'));
  const moduleUrl = new URL('../../src/config/generation-environment.ts', import.meta.url).href;
  const script = `import { readGenerationEnvironment } from ${JSON.stringify(moduleUrl)};
    process.stdout.write(JSON.stringify(readGenerationEnvironment(process.argv[1])));`;
  const env = { ...process.env };
  delete env.GROQ_API_KEY;
  delete env.GROQ_PLAN;
  const read = (extra: Record<string, string> = {}) =>
    JSON.parse(
      execFileSync(
        process.execPath,
        ['--experimental-strip-types', '--input-type=module', '-e', script, root],
        {
          env: { ...env, ...extra },
          encoding: 'utf8',
        },
      ),
    );
  try {
    await writeFile(join(root, '.env'), 'GROQ_API_KEY=legacy-test-key\nGROQ_PLAN=free\n');
    assert.equal(read().GROQ_API_KEY, 'legacy-test-key');
    await writeFile(join(root, '.env.groq'), 'GROQ_API_KEY=service-test-key\nGROQ_PLAN=free\n');
    assert.equal(read().GROQ_API_KEY, 'service-test-key');
    assert.equal(read({ GROQ_API_KEY: 'process-test-key' }).GROQ_API_KEY, 'process-test-key');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
