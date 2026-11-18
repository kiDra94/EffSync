// FE4 (decisions L1-L3): both message files have the same keys, every key is
// used in the code, and the .vue files that still have raw text (the baseline,
// check-i18n.baseline.json) may only shrink. FE17 deletes the baseline.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { listFiles } from './check-size.mjs';
import { RAW_TEXT_RULE, RAW_TEXT_EXEMPT } from './i18n-lint.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BASELINE = join(ROOT, 'scripts', 'check-i18n.baseline.json');

export function flattenKeys(messages, prefix = '') {
  return Object.entries(messages).flatMap(([key, value]) => (
    value && typeof value === 'object' ? flattenKeys(value, `${prefix}${key}.`) : [`${prefix}${key}`]
  ));
}

export function compareLocales(de, en) {
  const deKeys = new Set(flattenKeys(de));
  const enKeys = new Set(flattenKeys(en));
  return {
    missingInEn: [...deKeys].filter((key) => !enKeys.has(key)),
    missingInDe: [...enKeys].filter((key) => !deKeys.has(key)),
  };
}

/** Keys that appear in no source as a quoted string ('key', "key" or `key`). */
export function findUnusedKeys(keys, sources) {
  const text = sources.join('\n');
  return keys.filter((key) => !new RegExp(`['"\`]${key.replace(/\./g, '\\.')}['"\`]`).test(text));
}

export function staleBaselineEntries(baseline, filesWithRawText) {
  return baseline.filter((file) => !filesWithRawText.includes(file));
}

/** The .vue files (relative to src/) whose templates still have raw text. */
async function filesWithRawText(files) {
  const { ESLint } = await import('eslint');
  const { default: vueI18n } = await import('@intlify/eslint-plugin-vue-i18n');
  const eslint = new ESLint({
    cwd: ROOT,
    overrideConfig: [{
      files: ['src/**/*.vue'],
      plugins: { '@intlify/vue-i18n': vueI18n },
      rules: { '@intlify/vue-i18n/no-raw-text': RAW_TEXT_RULE },
    }],
  });
  const results = await eslint.lintFiles(files.map((file) => join(ROOT, 'src', file)));
  return results
    .filter((r) => r.messages.some((m) => m.ruleId === '@intlify/vue-i18n/no-raw-text'))
    .map((r) => relative(join(ROOT, 'src'), r.filePath).split('\\').join('/'));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const read = (name) => JSON.parse(readFileSync(join(ROOT, 'src', 'locales', name), 'utf8'));
  const de = read('de.json');
  const en = read('en.json');
  const errors = [];

  const { missingInEn, missingInDe } = compareLocales(de, en);
  missingInEn.forEach((key) => errors.push(`en.json lacks "${key}"`));
  missingInDe.forEach((key) => errors.push(`de.json lacks "${key}"`));

  const sources = listFiles(join(ROOT, 'src'), ['.vue', '.js'])
    .filter((file) => !/\.(spec|test)\.js$/.test(file) && !file.includes(`${join('src', 'locales')}`))
    .map((file) => readFileSync(file, 'utf8'));
  findUnusedKeys(flattenKeys(de), sources).forEach((key) => errors.push(`"${key}" is used nowhere in src/`));

  const vueFiles = listFiles(join(ROOT, 'src'), ['.vue'])
    .map((file) => relative(join(ROOT, 'src'), file).split('\\').join('/'))
    .filter((file) => !RAW_TEXT_EXEMPT.includes(`src/${file}`));
  if (process.argv.includes('--write-baseline')) {
    if (existsSync(BASELINE)) {
      console.error('check:i18n: the baseline exists; remove files from it as they are translated');
      process.exit(1);
    }
    const withRaw = await filesWithRawText(vueFiles);
    writeFileSync(BASELINE, JSON.stringify(withRaw.sort(), null, 2) + '\n');
    console.log(`check:i18n: baseline written, ${withRaw.length} files`);
    process.exit(0);
  }
  const baseline = existsSync(BASELINE) ? JSON.parse(readFileSync(BASELINE, 'utf8')) : [];
  // files off the baseline are checked by the lint rule in eslint.config.js
  staleBaselineEntries(baseline, await filesWithRawText(baseline))
    .forEach((file) => errors.push(`src/${file} has no raw text left; remove it from check-i18n.baseline.json`));

  if (errors.length) {
    errors.forEach((e) => console.error(`check:i18n: ${e}`));
    process.exit(1);
  }
  console.log(`check:i18n: ok, ${flattenKeys(de).length} keys in both languages, ${baseline.length} files with raw text left`);
}
