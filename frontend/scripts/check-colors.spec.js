// @vitest-environment node
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { findColorLiterals, scan, compareWithBaseline } from './check-colors.mjs';

// FE1 (decision Q2, claim T131): colors only through the tokens
describe('findColorLiterals', () => {
  it('finds hex, rgb(a) and hsl(a) values', () => {
    const found = findColorLiterals('a { color: #fff; background: rgba(0, 0, 0, .5); border-color: hsl(210 20% 50%); }', 'x.css');
    expect(found.map((f) => f.value)).toEqual(['#fff', 'rgba(', 'hsl(']);
  });

  it('finds named colors in color properties only', () => {
    const css = '.a { color: white; } .b { border: 1px solid red; } .c { content: "red"; display: block; }';
    expect(findColorLiterals(css, 'x.css').map((f) => f.value)).toEqual(['white', 'red']);
  });

  it('ignores keywords that are not colors', () => {
    const css = '.a { color: inherit; background: transparent; fill: currentColor; border-color: var(--border); }';
    expect(findColorLiterals(css, 'x.css')).toEqual([]);
  });

  it('ignores hashes that are not colors in templates and scripts', () => {
    const vue = '<template><a href="#">x</a><router-link to="#abc"/><template #default>y</template></template>\n<script>const id = "#board"; location.hash = "#feed";</script>';
    expect(findColorLiterals(vue, 'x.vue')).toEqual([]);
  });

  it('finds hex colors in script strings and style blocks of a .vue file', () => {
    const vue = "<script>const colors = ['#3498db', '#e74c3c'];</script>\n<style>.x { color: #222; }</style>";
    expect(findColorLiterals(vue, 'x.vue').map((f) => f.value)).toEqual(['#3498db', '#e74c3c', '#222']);
  });

  it('ignores issue references in comments', () => {
    expect(findColorLiterals('// see #144 and #147\nconst a = 1; /* #abc */', 'x.js')).toEqual([]);
    expect(findColorLiterals('/* #147: FE5 */ .a { color: var(--text); }', 'x.css')).toEqual([]);
    expect(findColorLiterals('<template><!-- #147 --><p>x</p></template>', 'x.vue')).toEqual([]);
  });

  it('keeps strings that contain // when stripping comments', () => {
    expect(findColorLiterals("const url = 'http://x'; const c = '#123456';", 'x.js').map((f) => f.value)).toEqual(['#123456']);
  });

  it('finds named colors in camelCase style objects and :style bindings', () => {
    expect(findColorLiterals("const ds = [{ borderColor: 'green', backgroundColor: 'white' }];", 'x.js').map((f) => f.value)).toEqual(['green', 'white']);
    expect(findColorLiterals('<template><div :style="{ backgroundColor: \'red\' }"></div></template>', 'x.vue').map((f) => f.value)).toEqual(['red']);
  });

  it('accepts rgb() and hsl() built from tokens', () => {
    expect(findColorLiterals('.a { background: rgb(var(--primary-rgb) / .5); color: rgba( var(--x), .1); }', 'x.css')).toEqual([]);
  });

  it('reads only declarations, not selectors', () => {
    expect(findColorLiterals('#fade { display: block; } .text-color:not(.white) { margin: 0; }', 'x.css')).toEqual([]);
    expect(findColorLiterals('@media (max-width: 900px) { #bed .a { color: #123; } }', 'x.css').map((f) => f.value)).toEqual(['#123']);
  });

  it('reports the line of each literal', () => {
    const found = findColorLiterals('.a {\n  color: #123456;\n}', 'x.css');
    expect(found[0].line).toBe(2);
  });
});

describe('scan and baseline', () => {
  let root;
  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'check-colors-'));
    mkdirSync(join(root, 'styles'));
    mkdirSync(join(root, 'views'));
  });
  afterEach(() => rmSync(root, { recursive: true, force: true }));

  it('exempts the token file and counts per file', () => {
    writeFileSync(join(root, 'styles', 'tokens.css'), ':root { --primary: #004aad; }');
    writeFileSync(join(root, 'views', 'A.vue'), '<style>.a { color: #111; background: #222; }</style>');
    writeFileSync(join(root, 'views', 'B.vue'), '<style>.b { color: var(--text); }</style>');
    expect(scan(root)).toEqual({ 'views/A.vue': 2 });
  });

  it('fails on a literal in a file that is not on the baseline', () => {
    const result = compareWithBaseline({ 'views/A.vue': 2, 'views/New.vue': 1 }, { 'views/A.vue': 2 });
    expect(result.newFiles).toEqual(['views/New.vue']);
    expect(result.ok).toBe(false);
  });

  it('fails when a file on the baseline gains literals', () => {
    const result = compareWithBaseline({ 'views/A.vue': 3 }, { 'views/A.vue': 2 });
    expect(result.grown).toEqual([{ file: 'views/A.vue', count: 3, allowed: 2 }]);
    expect(result.ok).toBe(false);
  });

  it('fails when a file lost literals until the baseline is lowered, so it only shrinks', () => {
    const result = compareWithBaseline({ 'views/A.vue': 1 }, { 'views/A.vue': 2, 'views/Done.vue': 4 });
    expect(result.shrunk).toEqual([{ file: 'views/A.vue', count: 1, allowed: 2 }]);
    expect(result.staleEntries).toEqual(['views/Done.vue']);
    expect(result.ok).toBe(false);
  });

  it('passes when the scan and the baseline agree', () => {
    expect(compareWithBaseline({ 'views/A.vue': 2 }, { 'views/A.vue': 2 }).ok).toBe(true);
  });

  it('may lower the baseline only when nothing grew', () => {
    expect(compareWithBaseline({ 'views/A.vue': 1 }, { 'views/A.vue': 2 }).canLower).toBe(true);
    expect(compareWithBaseline({ 'views/A.vue': 3, 'views/B.vue': 0 }, { 'views/A.vue': 2 }).canLower).toBe(false);
    expect(compareWithBaseline({ 'views/New.vue': 1 }, {}).canLower).toBe(false);
  });
});
