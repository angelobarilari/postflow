import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { missingLocalLinks } from '../quality/local-markdown-links.ts';

test('checks relative document/image paths and reports missing targets with line numbers', () => {
  const file = resolve('docs/example.md');
  const errors = missingLocalLinks(
    file,
    '[ok](../README.md)\n![missing](./missing.png)',
    (path) => path === resolve('README.md'),
  );
  assert.deepEqual(errors, [`${file}:2: missing ./missing.png`]);
});
test('ignores external links, anchors and both fenced and inline code examples', () => {
  const markdown =
    '[web](https://example.com) [anchor](#section)\n```md\n[example](missing.md)\n```\n~~~\n[example](missing.md)\n~~~\n`[code](missing.md)`';
  assert.deepEqual(
    missingLocalLinks(resolve('README.md'), markdown, () => false),
    [],
  );
});
test('handles spaces, URL-encoded paths and optional link titles', () => {
  const target = resolve('docs/My File.md');
  assert.deepEqual(
    missingLocalLinks(
      resolve('README.md'),
      '[a](<docs/My File.md>) [b](docs/My%20File.md#section "Title")',
      (path) => path === target,
    ),
    [],
  );
});
test('malformed encoding fails visibly rather than silently skipping a local link', () => {
  assert.equal(missingLocalLinks(resolve('README.md'), '[bad](docs/%zz.md)', () => true).length, 1);
});
