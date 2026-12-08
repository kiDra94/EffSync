// @vitest-environment node
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { countLines, findOversized } from './check-size.mjs';

// FE1 (decision Q16): no .vue file over 800 lines
describe('check-size', () => {
  let root;
  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'check-size-'));
    mkdirSync(join(root, 'views'));
  });
  afterEach(() => rmSync(root, { recursive: true, force: true }));

  const lines = (n) => Array.from({ length: n }, (_, i) => `line ${i}`).join('\n') + '\n';

  it('counts lines like wc -l, also without a final newline', () => {
    expect(countLines('')).toBe(0);
    expect(countLines('a\nb\n')).toBe(2);
    expect(countLines('a\nb')).toBe(2);
  });

  it('reports only .vue files over the limit, with their line count', () => {
    writeFileSync(join(root, 'views', 'Big.vue'), lines(801));
    writeFileSync(join(root, 'views', 'Edge.vue'), lines(800));
    writeFileSync(join(root, 'huge.js'), lines(2000));
    expect(findOversized(root)).toEqual([{ file: 'views/Big.vue', lines: 801 }]);
  });

  it('takes a different limit', () => {
    writeFileSync(join(root, 'A.vue'), lines(12));
    expect(findOversized(root, 10)).toEqual([{ file: 'A.vue', lines: 12 }]);
  });
});
