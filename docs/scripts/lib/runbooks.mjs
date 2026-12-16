// #180 O2 (OPS_DOCS_GOALS.md, E4): every runbook names its owner (a role)
// and the day it was last walked through on a real stack. Until it has been,
// `lastChecked: pending`; `check:pages --complete` (CI) wants a date.

/** The front matter's `key: value` lines (no nesting), or null without one. */
export function frontMatter(source) {
  const block = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(source);
  if (!block) return null;
  const fields = {};
  for (const line of block[1].split(/\r?\n/)) {
    const field = /^([A-Za-z][\w-]*):\s*(.*)$/.exec(line);
    if (field) fields[field[1]] = field[2].replace(/^(['"])(.*)\1$/, '$2').trim();
  }
  return fields;
}

/** A calendar date as YYYY-MM-DD that exists (no 30 February). */
function isDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

/**
 * Problems with the runbooks, as `path: problem` lines.
 * @param {{ path: string, source: string }[]} runbooks the how-to pages
 * @param {{ complete?: boolean, today?: string }} options `complete` wants a
 *   date in every runbook; `today` (YYYY-MM-DD) for the test, else the date now
 */
export function runbookProblems(runbooks, { complete = false, today = new Date().toISOString().slice(0, 10) } = {}) {
  const problems = [];
  for (const { path, source } of runbooks) {
    const fields = frontMatter(source) ?? {};
    if (!fields.owner) problems.push(`${path}: no owner (front matter)`);
    const checked = fields.lastChecked;
    if (!checked) problems.push(`${path}: no lastChecked (front matter)`);
    else if (checked === 'pending' && !complete) continue;
    else if (!isDate(checked)) problems.push(`${path}: lastChecked is "${checked}", not a date (YYYY-MM-DD)`);
    else if (checked > today) problems.push(`${path}: lastChecked ${checked} is in the future`);
  }
  return problems;
}
