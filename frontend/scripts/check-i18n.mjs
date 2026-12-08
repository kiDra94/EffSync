// FE4 (decisions L1-L3): both message files have the same keys and every key
// is used in the code. Raw text in templates is ESLint's no-raw-text rule in
// eslint.config.js, which covers every .vue file since FE17 (no baseline), so
// it runs once in CI (lint:check), not twice (FE17 review).
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { listFiles } from './check-size.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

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


  if (errors.length) {
    errors.forEach((e) => console.error(`check:i18n: ${e}`));
    process.exit(1);
  }
  console.log(`check:i18n: ok, ${flattenKeys(de).length} keys in both languages`);
}
