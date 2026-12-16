import assert from 'node:assert/strict';
import { test } from 'node:test';
import { frontMatter, runbookProblems } from './runbooks.mjs';

const page = (lines) => `---\n${lines.join('\n')}\n---\n\n# A runbook\n`;
const runbook = (lines, path = 'en/operations/how-to/backup.md') => ({ path, source: page(lines) });
const good = ['description: Back up the database.', 'owner: Operator (school IT)', 'lastChecked: 2026-12-10'];

test('reads the front matter', () => {
  assert.deepEqual(frontMatter(page(good)), {
    description: 'Back up the database.',
    owner: 'Operator (school IT)',
    lastChecked: '2026-12-10',
  });
  assert.equal(frontMatter('# No front matter\n'), null);
});

test('a runbook with owner and date passes, also with --complete', () => {
  assert.deepEqual(runbookProblems([runbook(good)], { complete: true }), []);
});

test('a runbook without an owner fails', () => {
  const problems = runbookProblems([runbook(good.filter((line) => !line.startsWith('owner')))]);
  assert.deepEqual(problems, ['en/operations/how-to/backup.md: no owner (front matter)']);
});

test('lastChecked must be a real date; "pending" only without --complete', () => {
  const pending = runbook([...good.slice(0, 2), 'lastChecked: pending']);
  assert.deepEqual(runbookProblems([pending]), []);
  assert.deepEqual(runbookProblems([pending], { complete: true }), [
    'en/operations/how-to/backup.md: lastChecked is "pending", not a date (YYYY-MM-DD)',
  ]);
  for (const value of ['2026-13-01', '2026-02-30', 'yesterday', '16.12.2026']) {
    assert.deepEqual(runbookProblems([runbook([...good.slice(0, 2), `lastChecked: ${value}`])]), [
      `en/operations/how-to/backup.md: lastChecked is "${value}", not a date (YYYY-MM-DD)`,
    ]);
  }
  assert.deepEqual(runbookProblems([runbook(good.slice(0, 2))]), [
    'en/operations/how-to/backup.md: no lastChecked (front matter)',
  ]);
});

test('a date in the future is refused', () => {
  const problems = runbookProblems([runbook([...good.slice(0, 2), 'lastChecked: 2999-01-01'])], {
    today: '2026-12-16',
  });
  assert.deepEqual(problems, ['en/operations/how-to/backup.md: lastChecked 2999-01-01 is in the future']);
});
