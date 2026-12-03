export default {
  '*.{ts,mjs}': ['biome lint --error-on-warnings --no-errors-on-unmatched', 'prettier --check'],
  '*.{json,yml,yaml,md}': 'prettier --check',
};
