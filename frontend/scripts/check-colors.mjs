// FE1 (decision Q2, claim T131): every color comes from src/styles/tokens.css.
// Finds color literals in src/**/*.{vue,css,js}. Files that still have some are
// listed in check-colors.baseline.json; the list may only shrink (FE17 deletes it).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { listFiles } from './check-size.mjs';

export const TOKEN_FILE = 'styles/tokens.css';
const BASELINE = join(dirname(fileURLToPath(import.meta.url)), 'check-colors.baseline.json');

const NAMED = ('aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown '
  + 'burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan '
  + 'darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred '
  + 'darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue '
  + 'dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray '
  + 'green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen '
  + 'lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink '
  + 'lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen '
  + 'linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue '
  + 'mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy '
  + 'oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip '
  + 'peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown '
  + 'seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle '
  + 'tomato turquoise violet wheat white whitesmoke yellow yellowgreen').split(' ');
const NAMED_RE = new RegExp(`(?<![\\w-])(${NAMED.join('|')})(?![\\w-])`, 'gi');
const HEX_CSS = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])/g;
// in scripts a hash is a color only inside a string-like context; "#feed"-like
// four-letter words are anchors, not colors
const HEX_SCRIPT = /(?<=['"`\s:(,])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3}|(?=[0-9a-fA-F]{0,3}\d)[0-9a-fA-F]{4})(?![\w-])/g;
// rgb()/hsl() built from tokens, like rgb(var(--primary-rgb) / .5), are fine
const FUNC = /\b(?:rgba?|hsla?)\((?!\s*var\()/g;
// CSS property names, and their camelCase spelling in style objects and Chart.js configs
const COLOR_PROP = /(?<![\w-])(?:[a-zA-Z-]*(?:color|Color)|background|backgroundColor|border(?:-?(?:top|right|bottom|left|Top|Right|Bottom|Left))?|outline|fill|stroke|box-?[sS]hadow|text-?[sS]hadow|column-?[rR]ule)\s*:\s*['"`]?([^;}"'`\n]*)/g;
const COLOR_ATTR = /\b(?:fill|stroke|stop-color|color|bgcolor)="([^"]*)"/g;
const STYLE_ATTR = /(?<![:\w-])style="([^"]*)"/g;
const STYLE_BINDING = /(?::|v-bind:)style="([^"]*)"/g;

/** Blanks out comments (keeping line breaks and strings), so issue numbers like #147 aren't colors. */
export function stripComments(text, kind) {
  const blank = (m) => m.replace(/[^\n]/g, ' ');
  if (kind === 'html') return text.replace(/<!--[\s\S]*?-->/g, blank);
  if (kind === 'css') return text.replace(/\/\*[\s\S]*?\*\//g, blank);
  return text.replace(/("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, (m, str) => (str ? m : blank(m)));
}

function matches(re, text, offset, out) {
  for (const m of text.matchAll(re)) out.push({ index: offset + m.index, value: m[0] });
}

function namedInProps(text, offset, out) {
  for (const m of text.matchAll(COLOR_PROP)) {
    const valueStart = m.index + m[0].length - m[1].length;
    for (const n of m[1].matchAll(NAMED_RE)) out.push({ index: offset + valueStart + n.index, value: n[0] });
  }
}

/** Declarations without a selector: a block's content or a style attribute. */
function declarations(text, offset, out) {
  matches(HEX_CSS, text, offset, out);
  matches(FUNC, text, offset, out);
  namedInProps(text, offset, out);
}

/** A stylesheet: only what is inside rule blocks, so `#fade { … }` isn't a color. */
function css(raw, offset, out) {
  const text = stripComments(raw, 'css');
  for (const m of text.matchAll(/\{([^{}]*)\}/g)) declarations(m[1], offset + m.index + 1, out);
}

function script(raw, offset, out) {
  const text = stripComments(raw, 'js');
  matches(HEX_SCRIPT, text, offset, out);
  matches(FUNC, text, offset, out);
  namedInProps(text, offset, out);
}

function template(raw, offset, out) {
  const text = stripComments(raw, 'html');
  for (const re of [COLOR_ATTR, STYLE_ATTR]) {
    for (const m of text.matchAll(re)) declarations(m[1], offset + m.index + m[0].indexOf(m[1]), out);
  }
  for (const m of text.matchAll(STYLE_BINDING)) script(m[1], offset + m.index + m[0].indexOf(m[1]), out);
  matches(FUNC, text, offset, out);
}

/** The color literals in one file's text: [{ value, line }]. */
export function findColorLiterals(text, name) {
  const out = [];
  if (name.endsWith('.css')) css(text, 0, out);
  else if (name.endsWith('.js')) script(text, 0, out);
  else {
    // a .vue file: style and script blocks, the rest is template
    let rest = text;
    for (const m of text.matchAll(/<(style|script)\b[^>]*>([\s\S]*?)<\/\1>/g)) {
      const start = m.index + m[0].indexOf('>') + 1;
      (m[1] === 'style' ? css : script)(m[2], start, out);
      rest = rest.slice(0, m.index) + ' '.repeat(m[0].length) + rest.slice(m.index + m[0].length);
    }
    template(rest, 0, out);
  }
  const unique = [...new Map(out.map((f) => [`${f.index}:${f.value}`, f])).values()].sort((a, b) => a.index - b.index);
  return unique.map(({ index, value }) => ({ value, line: text.slice(0, index).split('\n').length }));
}

/** { 'path/in/src': count } for every file with color literals. */
export function scan(root) {
  const counts = {};
  for (const file of listFiles(root, ['.vue', '.css', '.js']).sort()) {
    const rel = relative(root, file).split('\\').join('/');
    if (rel === TOKEN_FILE || /\.(spec|test)\.js$/.test(rel)) continue;
    const found = findColorLiterals(readFileSync(file, 'utf8'), rel);
    if (found.length) counts[rel] = found.length;
  }
  return counts;
}

/**
 * The baseline maps each file to the number of literals it may still hold.
 * A count may not grow, and a file that lost literals has to be lowered in
 * the baseline (`npm run check:colors -- --lower-baseline`), so it only shrinks.
 */
export function compareWithBaseline(counts, baseline) {
  const newFiles = Object.keys(counts).filter((file) => !(file in baseline));
  const staleEntries = Object.keys(baseline).filter((file) => !(file in counts));
  const grown = [];
  const shrunk = [];
  for (const [file, count] of Object.entries(counts)) {
    if (!(file in baseline)) continue;
    if (count > baseline[file]) grown.push({ file, count, allowed: baseline[file] });
    if (count < baseline[file]) shrunk.push({ file, count, allowed: baseline[file] });
  }
  const ok = !newFiles.length && !staleEntries.length && !grown.length && !shrunk.length;
  return { newFiles, staleEntries, grown, shrunk, ok, canLower: !newFiles.length && !grown.length };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const src = join(dirname(fileURLToPath(import.meta.url)), '..', 'src');
  const counts = scan(src);
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const write = () => writeFileSync(BASELINE, JSON.stringify(counts, null, 2) + '\n');
  if (process.argv.includes('--write-baseline')) {
    // only for the first baseline (FE1); afterwards only --lower-baseline, which
    // refuses grown counts, so the baseline can't be reset to more literals
    if (existsSync(BASELINE)) {
      console.error('check:colors: the baseline exists; use --lower-baseline');
      process.exit(1);
    }
    write();
    console.log(`check:colors: baseline written, ${Object.keys(counts).length} files, ${total} literals`);
    process.exit(0);
  }
  const baseline = existsSync(BASELINE) ? JSON.parse(readFileSync(BASELINE, 'utf8')) : {};
  const result = compareWithBaseline(counts, baseline);
  if (process.argv.includes('--lower-baseline')) {
    if (!result.canLower) {
      console.error('check:colors: the baseline can only be lowered; fix the new or grown files first');
      process.exit(1);
    }
    write();
    console.log(`check:colors: baseline lowered to ${Object.keys(counts).length} files, ${total} literals`);
    process.exit(0);
  }
  const { newFiles, staleEntries, grown, shrunk, ok } = result;
  for (const file of newFiles) {
    console.error(`src/${file}: color literals outside the tokens:`);
    for (const f of findColorLiterals(readFileSync(join(src, file), 'utf8'), file).slice(0, 10)) console.error(`  line ${f.line}: ${f.value}`);
  }
  for (const { file, count, allowed } of grown) console.error(`src/${file}: ${count} color literals, the baseline allows ${allowed}`);
  for (const { file, count, allowed } of shrunk) console.error(`src/${file}: ${count} color literals, down from ${allowed}; run npm run check:colors -- --lower-baseline`);
  for (const file of staleEntries) console.error(`src/${file}: no color literals left; run npm run check:colors -- --lower-baseline`);
  if (!ok) process.exit(1);
  console.log(`check:colors: ok, ${Object.keys(counts).length} baseline files with ${total} literals left`);
}
