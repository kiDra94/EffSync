import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pathParameterText, renderApiPages, undocumented } from './openapi.mjs';

const doc = {
  openapi: '3.0.0',
  info: { title: 'EffSync API', version: '1.0' },
  tags: [
    { name: 'tasks', description: 'Task Management' },
    { name: 'health', description: 'Health Check' },
  ],
  components: {
    securitySchemes: { bearer: { type: 'http', scheme: 'bearer' } },
    schemas: {
      UpdateTaskDto: {
        type: 'object',
        properties: {
          title: { type: 'string', maxLength: 255, description: 'The <title> | shown on the card' },
          status: { type: 'string', enum: ['open', 'done'] },
          tags: { type: 'array', items: { type: 'string' } },
          parent: { $ref: '#/components/schemas/ParentDto' },
        },
        required: ['title'],
      },
      ParentDto: { type: 'object', properties: { id: { type: 'number', minimum: 1 } }, required: ['id'] },
      UnusedDto: { type: 'object', properties: {} },
    },
  },
  paths: {
    '/api/tasks/{id}': {
      patch: {
        operationId: 'TaskController_update',
        summary: 'Change a task',
        description: 'Only {{ owners }} change the deadline.',
        tags: ['tasks'],
        security: [{ bearer: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'number' } }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/UpdateTaskDto' } } } },
        responses: { 200: { description: '' }, 403: { description: 'Fehlende Rolle oder Berechtigung' } },
      },
    },
    '/api/health': {
      get: { operationId: 'HealthController_check', summary: 'Is the API up?', tags: ['health'], responses: { 200: { description: 'ok' } } },
    },
  },
};

const { pages, sidebar } = renderApiPages(doc);

test('one page per tag, and an overview', () => {
  assert.deepEqual([...pages.keys()].sort(), ['health.md', 'index.md', 'tasks.md']);
  assert.match(pages.get('index.md'), /\| \[Task Management\]\(\.\/tasks\) \| `tasks` \| 1 \|/);
  assert.deepEqual(sidebar, [
    { text: 'Health Check', link: '/en/operations/reference/api/health' },
    { text: 'Task Management', link: '/en/operations/reference/api/tasks' },
  ]);
});

test('an operation: heading with its own anchor, sign-in, parameters, body, responses', () => {
  const page = pages.get('tasks.md');
  assert.match(page, /^---\ndescription: "The routes of Task Management/);
  assert.match(page, /## `PATCH \/api\/tasks\/\{id\}` \{#patch-api-tasks-id\}\n\nChange a task/);
  assert.match(page, /\*\*Sign-in:\*\* bearer token/);
  assert.match(page, /\| `id` \| path \| number \| yes \|/);
  assert.match(page, /\*\*Body\*\* \(`application\/json`, required\): \[`UpdateTaskDto`\]\(#schema-updatetaskdto\)/);
  assert.match(page, /\| `403` \| Fehlende Rolle oder Berechtigung \|/);
  assert.match(page, /\| `200` \| – \|/);
});

test('the schemas the page uses, nested ones too, and no others', () => {
  const page = pages.get('tasks.md');
  assert.match(page, /### `UpdateTaskDto` \{#schema-updatetaskdto\}/);
  assert.match(page, /### `ParentDto` \{#schema-parentdto\}/);
  assert.doesNotMatch(page, /UnusedDto/);
  assert.match(page, /\| `title` \| string \| yes \| max length 255 \| The &lt;title&gt; \\\| shown on the card \|/);
  assert.match(page, /\| `status` \| `open` \\\| `done` \| no \|/);
  assert.match(page, /\| `tags` \| string\[\] \| no \|/);
  assert.match(page, /\| `parent` \| \[`ParentDto`\]\(#schema-parentdto\) \| no \|/);
  assert.match(page, /\| `id` \| number \| yes \| minimum 1 \|/);
});

test('text that VitePress would read as Vue is escaped', () => {
  const page = pages.get('tasks.md');
  assert.doesNotMatch(page, /\{\{/);
  assert.match(page, /Only &#123;&#123; owners &#125;&#125; change the deadline\./);
});

test('the front matter is quoted, since a description may hold ": "', () => {
  assert.match(pages.get('index.md'), /^---\ndescription: "EffSync's REST API: the sign-in/);
});

test('a route without sign-in says so', () => {
  assert.match(pages.get('health.md'), /\*\*Sign-in:\*\* none/);
});

test('a path parameter without a text gets one from the path', () => {
  assert.equal(pathParameterText('/api/tasks/{id}', 'id'), "the task's id");
  assert.equal(pathParameterText('/api/classes/{id}/students', 'id'), "the class's id");
  assert.equal(pathParameterText('/api/chat-rooms/{id}/members/{userId}', 'id'), "the chat room's id");
  assert.equal(pathParameterText('/api/chat-rooms/{id}/members/{userId}', 'userId'), "the user's id");
  assert.equal(pathParameterText('/api/tasks/templates/{templateId}', 'templateId'), "the template's id");
  assert.equal(pathParameterText('/api/odd/{slug}', 'slug'), null);
  assert.match(pages.get('tasks.md'), /\| `id` \| path \| number \| yes \| the task's id \|/);
});

test('lists the fields and parameters without a description', () => {
  assert.deepEqual(undocumented(doc), [
    'schema UpdateTaskDto: status',
    'schema UpdateTaskDto: tags',
    'schema UpdateTaskDto: parent',
    'schema ParentDto: id',
  ]);
  const withQuery = structuredClone(doc);
  withQuery.paths['/api/health'].get.parameters = [{ name: 'verbose', in: 'query', required: false, schema: { type: 'boolean' } }];
  assert.deepEqual(undocumented(withQuery).slice(-1), ['GET /api/health: parameter verbose']);
});
