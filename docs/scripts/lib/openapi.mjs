// #180 O4 (OPS_DOCS_GOALS.md, E3): the REST API reference, generated from the
// backend's openapi.json (npm run openapi:export in backend/): an overview and
// one page per tag, each with its routes and the schemas they use. Static
// Markdown, so the local search finds it and the site's CSP stays strict.

const BASE = '/en/operations/reference/api';

// "chat-rooms" -> "chat room", "classes" -> "class"
const singular = (segment) => segment.replace(/-/g, ' ').replace(/(ss)es$|s$/, '$1');

/**
 * A path parameter's text when the code gives none: `{id}` belongs to the
 * collection before it (`/api/tasks/{id}`: the task's id), `{userId}` names
 * its own. Null when the path says nothing about it.
 */
export function pathParameterText(path, name) {
  if (name === 'id') {
    const collection = new RegExp(`/([a-z-]+)/\\{${name}\\}`).exec(path)?.[1];
    return collection ? `the ${singular(collection)}'s id` : null;
  }
  const named = /^([a-z]+)Id$/.exec(name);
  return named ? `the ${named[1]}'s id` : null;
}

const parameterText = (path, parameter) =>
  parameter.description || (parameter.in === 'path' ? pathParameterText(path, parameter.name) : null);

/** The schema fields and parameters that have no description (#180, the user's decision). */
export function undocumented(doc) {
  const missing = [];
  for (const [name, schema] of Object.entries(doc.components?.schemas ?? {})) {
    for (const [property, definition] of Object.entries(schema.properties ?? {})) {
      if (!definition.description) missing.push(`schema ${name}: ${property}`);
    }
  }
  for (const [path, item] of Object.entries(doc.paths ?? {})) {
    for (const method of METHODS) {
      for (const parameter of item[method]?.parameters ?? []) {
        if (!parameterText(path, parameter)) missing.push(`${method.toUpperCase()} ${path}: parameter ${parameter.name}`);
      }
    }
  }
  return missing;
}
const METHODS = ['get', 'post', 'put', 'patch', 'delete'];
const SIGN_IN = { bearer: 'bearer token', 'refresh-cookie': 'the refresh cookie' };

/** Plain text in a page: no HTML, no Vue interpolation, no table breaks. */
function text(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\{/g, '&#123;')
    .replace(/\}/g, '&#125;')
    .replace(/\s*\n\s*/g, ' ')
    .replace(/\|/g, '\\|')
    .trim();
}

const anchor = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const schemaAnchor = (name) => `schema-${anchor(name)}`;
const refName = (ref) => ref.split('/').pop();

/** A schema's type as a table cell; names the schemas it refers to in `seen`. */
function typeOf(schema = {}, seen) {
  if (schema.$ref) {
    const name = refName(schema.$ref);
    seen.add(name);
    return `[\`${name}\`](#${schemaAnchor(name)})`;
  }
  if (schema.allOf?.length === 1) return typeOf(schema.allOf[0], seen);
  if (schema.oneOf || schema.anyOf) return (schema.oneOf ?? schema.anyOf).map((part) => typeOf(part, seen)).join(' or ');
  let type;
  if (schema.enum) type = schema.enum.map((value) => `\`${text(value)}\``).join(' \\| ');
  else if (schema.type === 'array') type = `${typeOf(schema.items, seen)}[]`;
  else type = schema.format ? `${schema.type ?? 'any'} (${schema.format})` : (schema.type ?? 'any');
  return schema.nullable ? `${type} or null` : type;
}

function constraintsOf(schema = {}) {
  const parts = [];
  if (schema.minLength !== undefined) parts.push(`min length ${schema.minLength}`);
  if (schema.maxLength !== undefined) parts.push(`max length ${schema.maxLength}`);
  if (schema.minimum !== undefined) parts.push(`minimum ${schema.minimum}`);
  if (schema.maximum !== undefined) parts.push(`maximum ${schema.maximum}`);
  if (schema.minItems !== undefined) parts.push(`at least ${schema.minItems} items`);
  if (schema.maxItems !== undefined) parts.push(`at most ${schema.maxItems} items`);
  if (schema.pattern !== undefined) parts.push(`pattern \`${text(schema.pattern)}\``);
  if (schema.default !== undefined) parts.push(`default \`${text(JSON.stringify(schema.default))}\``);
  return parts.join(', ') || '–';
}

function signInOf(operation) {
  const schemes = (operation.security ?? []).flatMap((requirement) => Object.keys(requirement));
  return schemes.length ? schemes.map((scheme) => SIGN_IN[scheme] ?? `\`${scheme}\``).join(' or ') : 'none';
}

function renderOperation(path, method, operation, seen) {
  const lines = [`## \`${method.toUpperCase()} ${path}\` {#${anchor(`${method} ${path}`)}}`, '', text(operation.summary) || '–'];
  if (operation.description) lines.push('', text(operation.description));
  lines.push('', `**Sign-in:** ${signInOf(operation)}`);

  if (operation.parameters?.length) {
    lines.push('', '| Parameter | In | Type | Required | Description |', '|---|---|---|---|---|');
    for (const parameter of operation.parameters) {
      lines.push(`| \`${parameter.name}\` | ${parameter.in} | ${typeOf(parameter.schema, seen)} | ${parameter.required ? 'yes' : 'no'} | ${text(parameterText(path, parameter)) || '–'} |`);
    }
  }

  const body = operation.requestBody;
  if (body) {
    for (const [type, content] of Object.entries(body.content ?? {})) {
      lines.push('', `**Body** (\`${type}\`${body.required ? ', required' : ''}): ${typeOf(content.schema, seen)}`);
    }
  }

  lines.push('', '| Answer | Description |', '|---|---|');
  for (const [status, response] of Object.entries(operation.responses ?? {})) {
    const schema = Object.values(response.content ?? {})[0]?.schema;
    const returns = schema && (schema.$ref || schema.items?.$ref) ? ` Returns ${typeOf(schema, seen)}.` : '';
    lines.push(`| \`${status}\` | ${(text(response.description) + returns).trim() || '–'} |`);
  }
  return lines;
}

function renderSchemas(names, schemas) {
  const lines = [];
  const queue = [...names];
  const done = new Set();
  while (queue.length) {
    const name = queue.shift();
    if (done.has(name)) continue;
    done.add(name);
    const schema = schemas[name] ?? {};
    const nested = new Set();
    lines.push('', `### \`${name}\` {#${schemaAnchor(name)}}`, '');
    const properties = Object.entries(schema.properties ?? {});
    if (!properties.length) {
      lines.push(schema.type === 'object' || !schema.type ? 'No fields.' : `${typeOf(schema, nested)}`);
    } else {
      const required = new Set(schema.required ?? []);
      lines.push('| Field | Type | Required | Constraints | Description |', '|---|---|---|---|---|');
      for (const [property, definition] of properties) {
        lines.push(`| \`${property}\` | ${typeOf(definition, nested)} | ${required.has(property) ? 'yes' : 'no'} | ${constraintsOf(definition)} | ${text(definition.description) || '–'} |`);
      }
    }
    queue.push(...[...nested].filter((next) => !done.has(next)));
  }
  return lines;
}

function frontMatter(description) {
  // quoted: a description with ": " would be a YAML mapping
  return ['---', `description: ${JSON.stringify(description)}`, '---', ''];
}

const GENERATED = '<!-- generated from docs/openapi.json by docs/scripts/gen-api.mjs: change the backend, then npm run openapi:export (backend) and npm run gen:api (docs) -->';

/**
 * The pages of the API reference: `index.md` and `<tag>.md`, and the
 * sidebar's entries, ordered by the tags' descriptions.
 */
export function renderApiPages(doc) {
  const tags = new Map((doc.tags ?? []).map((tag) => [tag.name, tag.description || tag.name]));
  const byTag = new Map();
  for (const [path, item] of Object.entries(doc.paths ?? {})) {
    for (const method of METHODS) {
      const operation = item[method];
      if (!operation) continue;
      const tag = operation.tags?.[0] ?? 'other';
      if (!tags.has(tag)) tags.set(tag, tag);
      if (!byTag.has(tag)) byTag.set(tag, []);
      byTag.get(tag).push({ path, method, operation });
    }
  }
  const ordered = [...byTag.keys()].sort((a, b) => tags.get(a).localeCompare(tags.get(b)));
  const schemas = doc.components?.schemas ?? {};
  const pages = new Map();

  for (const tag of ordered) {
    const title = tags.get(tag);
    const seen = new Set();
    const lines = [...frontMatter(`The routes of ${title} in EffSync's REST API, with their parameters and answers.`), `# ${text(title)}`, '', GENERATED, '', `The routes with the tag \`${tag}\`. [The overview](./) explains the sign-in and the errors all routes share.`];
    for (const { path, method, operation } of byTag.get(tag)) lines.push('', ...renderOperation(path, method, operation, seen));
    if (seen.size) lines.push('', '## Schemas', ...renderSchemas(seen, schemas));
    pages.set(`${tag}.md`, `${lines.join('\n')}\n`);
  }

  const count = (tag) => byTag.get(tag).length;
  const total = ordered.reduce((sum, tag) => sum + count(tag), 0);
  const index = [
    ...frontMatter("EffSync's REST API: the sign-in, the errors, and every route by area."),
    '# REST API',
    '',
    GENERATED,
    '',
    `${text(doc.info?.title)} ${text(doc.info?.version)}: ${total} routes, all under \`/api/\`. This reference is generated from the backend's OpenAPI document, so it lists exactly what the code declares. Swagger UI shows the same at \`/api\` of a backend with \`ENABLE_SWAGGER=true\`.`,
    '',
    '## Sign-in',
    '',
    '- **Bearer token:** almost every route wants `Authorization: Bearer <token>`. `POST /api/auth/login` returns the token (15 minutes); the app renews it in the background.',
    '- **The refresh cookie:** only `POST /api/auth/refresh` and `POST /api/auth/logout` read it, only from the app\'s own origin, and the browser keeps it from scripts.',
    '- Rights are checked on every request. A route answers `401` without a valid token, and `403` when the role or a permission is missing.',
    '',
    '## Errors',
    '',
    '| Answer | When |',
    '|---|---|',
    '| `400` | the body or a parameter is invalid; `message` lists what |',
    '| `401` | no token, an expired one, or a wrong password |',
    '| `403` | the role or permission is missing |',
    '| `404` | the thing doesn\'t exist |',
    '| `429` | a [rate limit](../rate-limits) was hit |',
    '',
    '## Areas',
    '',
    '| Area | Tag | Routes |',
    '|---|---|---|',
    ...ordered.map((tag) => `| [${text(tags.get(tag))}](./${tag}) | \`${tag}\` | ${count(tag)} |`),
  ];
  pages.set('index.md', `${index.join('\n')}\n`);

  const sidebar = ordered.map((tag) => ({ text: tags.get(tag), link: `${BASE}/${tag}` }));
  return { pages, sidebar };
}
