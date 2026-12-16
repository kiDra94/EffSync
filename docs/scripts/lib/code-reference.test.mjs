import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Application } from 'typedoc';
import { finishPage, treeChanges, undocumentedExports } from './code-reference.mjs';

const fixtures = new URL('./fixtures/code/', import.meta.url).pathname;

async function convert() {
  const app = await Application.bootstrap({
    entryPoints: [fixtures.replace(/\/$/, '')],
    entryPointStrategy: 'expand',
    exclude: ['**/tsconfig.json'],
    tsconfig: `${fixtures}tsconfig.json`,
    skipErrorChecking: true,
    logLevel: 'Error',
  });
  return app.convert();
}

test('every exported class, function, type, interface, enum and variable needs a comment; members do not', async () => {
  const project = await convert();
  assert.ok(project);
  assert.deepEqual(undocumentedExports(project), [
    'gaps.arrow (Function)',
    'gaps.bare (Function)',
    'gaps.Colour (Enumeration)',
    'gaps.Id (Type Alias)',
    'gaps.limit (Variable)',
    'gaps.Plain (Class)',
    'gaps.Shape (Interface)',
  ]);
});

test('what regenerating changed: changed, new and gone files', () => {
  const before = new Map([['a.md', 'one'], ['b.md', 'two'], ['c.md', 'three']]);
  const after = new Map([['a.md', 'one'], ['b.md', 'TWO'], ['d.md', 'four']]);
  assert.deepEqual(treeChanges(before, after), ['b.md changed', 'c.md is gone', 'd.md is new']);
  assert.deepEqual(treeChanges(before, new Map(before)), []);
});

test('a page gets a description, and its table anchors the form the links use', () => {
  const page = '# contexts/task-management/presentation/dto/create-task.dto\n\n| <a id="property-parent_task_id"></a> `parent_task_id?` | `number` |\n';
  assert.equal(
    finishPage('backend', 'contexts/task-management/presentation/dto/create-task.dto.md', page),
    '---\ndescription: "contexts/task-management/presentation/dto/create-task.dto in EffSync\'s backend code: its exports and their doc comments."\n---\n\n' +
      '# contexts/task-management/presentation/dto/create-task.dto\n\n| <a id="property-parent-task-id"></a> `parent_task_id?` | `number` |\n',
  );
});

test('a name with leading underscores gets one hyphen, as in the links', () => {
  assert.match(finishPage('backend', 'shared/domain/transaction.md', '| <a id="property-__transaction"></a> |'), /<a id="property-transaction"><\/a>/);
});

test('the overview of a side, and files that are no page, are left as they are but for the overview\'s description', () => {
  assert.match(finishPage('frontend', 'index.md', '# Frontend code\n'), /^---\ndescription: "EffSync's frontend code: the modules and their doc comments."\n---\n\n# Frontend code/);
  assert.equal(finishPage('backend', 'typedoc-sidebar.json', '[{"text":"a_b"}]'), '[{"text":"a_b"}]');
});
