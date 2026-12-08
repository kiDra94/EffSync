// FE1 (decision Q16): fails when a .vue file in src/ has more than 800 lines.
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const LIMIT = 800;

/** All files below dir with one of the extensions, skipping node_modules. */
export function listFiles(dir, extensions) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === 'node_modules' ? [] : listFiles(path, extensions);
    return extensions.some((ext) => entry.name.endsWith(ext)) ? [path] : [];
  });
}

/** Lines as `wc -l` counts them, plus a last line without a newline. */
export function countLines(text) {
  if (text === '') return 0;
  const newlines = text.split('\n').length - 1;
  return text.endsWith('\n') ? newlines : newlines + 1;
}

export function findOversized(root, limit = LIMIT) {
  return listFiles(root, ['.vue'])
    .map((file) => ({ file: relative(root, file).split('\\').join('/'), lines: countLines(readFileSync(file, 'utf8')) }))
    .filter((entry) => entry.lines > limit)
    .sort((a, b) => b.lines - a.lines);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const src = join(dirname(fileURLToPath(import.meta.url)), '..', 'src');
  const oversized = findOversized(src);
  if (oversized.length) {
    console.error(`check:size: ${oversized.length} .vue file(s) over ${LIMIT} lines:`);
    for (const { file, lines } of oversized) console.error(`  src/${file}: ${lines}`);
    process.exit(1);
  }
  console.log(`check:size: no .vue file over ${LIMIT} lines`);
}
