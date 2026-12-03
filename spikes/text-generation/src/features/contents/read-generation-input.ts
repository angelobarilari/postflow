import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { inputSchema } from '@postflow/contracts/generation';

export async function readGenerationInput(args: string[], spikeDir: string) {
  const options = parseOptions(args);
  const raw = JSON.parse(
    await readFile(resolve(spikeDir, options['--input'] ?? 'fixtures/spendwise.json'), 'utf8'),
  );
  return inputSchema.parse({
    ...raw,
    ...(options['--tone'] ? { tone: options['--tone'] } : {}),
    ...(options['--language'] ? { language: options['--language'] } : {}),
    ...(options['--topic'] ? { topic: options['--topic'] } : {}),
  });
}

function parseOptions(args: string[]): Record<string, string> {
  const options: Record<string, string> = {};
  for (let i = 0; i < args.length; i += 2) {
    const option = args[i],
      value = args[i + 1];
    if (!option || !['--input', '--tone', '--language', '--topic'].includes(option) || !value)
      throw new Error('Invalid CLI arguments.');
    options[option] = value;
  }
  return options;
}
