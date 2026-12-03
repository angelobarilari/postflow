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
      const raw = match[1]!.trim();
      const target = raw.startsWith('<') ? raw.slice(1, raw.indexOf('>')) : raw.split(/\s+/)[0]!;
      if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(target)) continue;
      const path = target.split(/[?#]/)[0];
      if (!path) continue;
      try {
        if (!exists(resolve(dirname(file), decodeURIComponent(path))))
          errors.push(`${file}:${index + 1}: missing ${path}`);
      } catch {
        errors.push(`${file}:${index + 1}: invalid local link`);
      }
    }
  }
  return errors;
}
