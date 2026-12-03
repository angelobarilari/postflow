import { build } from 'esbuild';

await build({
  entryPoints: ['./src/index.ts'],
  outfile: 'dist/worker.js',
  bundle: true,
  format: 'esm',
  platform: 'browser',
  external: ['node:*'],
});
