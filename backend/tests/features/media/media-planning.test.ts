import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createMediaImportPlan } from '../../../src/features/media/media-planning.ts';

const file = (fileName: string) => ({
  fileName,
  relativePath: fileName,
  sizeBytes: 12,
  sha256: fileName.padEnd(64, '0').slice(0, 64),
  mediaKind: 'image' as const,
  directoryName: null,
});

test('Windows copy names group an unsuffixed image with numbered copies in order', () => {
  const plan = createMediaImportPlan({
    sourceDirectory: 'C:\\Downloads',
    brandId: null,
    scannedFiles: [
      file('bedroom (2).jpg'),
      file('theater (2).jpg'),
      file('bedroom.jpg'),
      file('theater.jpg'),
      file('solo.png'),
    ],
    ignoredFiles: [],
    id: '32efc77a-1df4-4dc7-a8c0-0106089a8d1c',
    createdAt: '2026-01-01T00:00:00.000Z',
  });

  assert.deepEqual(
    plan.groups.map(({ label, sourceKind, assets }) => ({
      label,
      sourceKind,
      files: assets.map(({ fileName, order }) => [order, fileName]),
    })),
    [
      {
        label: 'bedroom',
        sourceKind: 'filename_sequence',
        files: [
          [1, 'bedroom.jpg'],
          [2, 'bedroom (2).jpg'],
        ],
      },
      {
        label: 'theater',
        sourceKind: 'filename_sequence',
        files: [
          [1, 'theater.jpg'],
          [2, 'theater (2).jpg'],
        ],
      },
      { label: 'solo', sourceKind: 'single_file', files: [[1, 'solo.png']] },
    ],
  );
});

test('identical file contents in separate groups do not create the same catalog identity', () => {
  const first = file('first.jpg');
  const second = { ...file('second.jpg'), sha256: first.sha256 };
  const plan = createMediaImportPlan({
    sourceDirectory: 'C:\\Downloads',
    brandId: null,
    scannedFiles: [first, second],
    ignoredFiles: [],
    id: '32efc77a-1df4-4dc7-a8c0-0106089a8d1c',
    createdAt: '2026-01-01T00:00:00.000Z',
  });

  assert.notEqual(plan.groups[0]?.id, plan.groups[1]?.id);
});
