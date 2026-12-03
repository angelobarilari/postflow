import { resolve, dirname } from 'node:path';
import { existsSync } from 'node:fs';

/** Checks inline local links/images, matching Spendwise's dependency-free check; not external URLs or heading anchors. */
export function missingLocalLinks(
  file: string,
  markdown: string,
  exists: (path: string) => boolean = existsSync,
) {
  const errors: string[] = [];
  let fence: { character: string; length: number } | undefined;
  for (const [index, line] of markdown.split(/\r?\n/).entries()) {
    const delimiter = line.trimStart().match(/^(`{3,}|~{3,})/);
    if (delimiter?.[1]) {
      if (!fence) fence = { character: delimiter[1][0]!, length: delimiter[1].length };
      else if (delimiter[1][0] === fence.character && delimiter[1].length >= fence.length)
        fence = undefined;
      continue;
    }
    if (fence) continue;
    const content = line.replace(/`+[^`]*`+/g, '');
    for (const match of content.matchAll(/!?\[[^\]]*\]\(([^)]+)\)/g)) {
      const error = checkLocalLink(file, index + 1, match[1]!, exists);
      if (error) errors.push(error);
    }
  }
  return errors;
}

function checkLocalLink(
  file: string,
  line: number,
  destination: string,
  exists: (path: string) => boolean,
): string | undefined {
  const raw = destination.trim();
  const target = raw.startsWith('<') ? raw.slice(1, raw.indexOf('>')) : raw.split(/\s+/)[0]!;
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(target)) return undefined;
  const path = target.split(/[?#]/)[0];
  if (!path) return undefined;
  try {
    if (!exists(resolve(dirname(file), decodeURIComponent(path))))
      return `${file}:${line}: missing ${path}`;
  } catch {
    return `${file}:${line}: invalid local link`;
  }
}
