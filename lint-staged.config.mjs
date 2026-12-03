export default {
  '*.{ts,mjs}': [
    'biome lint --error-on-warnings --no-errors-on-unmatched',
    'prettier --check',
    'node --experimental-strip-types scripts/quality/check-import-spacing.ts',
  ],
  '*.{json,yml,yaml,md}': 'prettier --check',
};
