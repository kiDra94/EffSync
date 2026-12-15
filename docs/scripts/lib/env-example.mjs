// #180 O3 (OPS_DOCS_GOALS.md): the configuration reference comes from the
// comments in .env.prod.example, and a check finds variables nobody wrote down.
//
// The format of .env.prod.example:
// - `# == Title ==` starts a section (a table on the page)
// - the comment lines right above a variable describe it; variables that
//   follow without a comment of their own share it (one row)
// - `# NAME=value` is optional: the value is its default
// - a blank line ends a description; comments before the first section are
//   the file's own introduction

const SECTION = /^#\s*==\s*(.+?)\s*==\s*$/;
const VARIABLE = /^([A-Z][A-Z0-9_]*)=(.*)$/;
const COMMENTED_VARIABLE = /^#\s*([A-Z][A-Z0-9_]*)=(.*)$/;

const unquote = (value) => value.trim().replace(/^(["'])(.*)\1$/, '$2');

/** The sections of .env.prod.example with their rows. Throws on a variable it can't place. */
export function parseEnvExample(text) {
  const sections = [];
  let section = null;
  let comment = [];
  let row = null;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (line === '') {
      comment = [];
      row = null;
      continue;
    }
    const title = SECTION.exec(line);
    if (title) {
      section = { title: title[1], rows: [] };
      sections.push(section);
      comment = [];
      row = null;
      continue;
    }
    const active = VARIABLE.exec(line);
    const commented = active ? null : COMMENTED_VARIABLE.exec(line);
    if (!active && !commented) {
      if (line.startsWith('#')) comment.push(line.replace(/^#\s?/, ''));
      continue;
    }
    const [, name, value] = active ?? commented;
    if (!section) throw new Error(`${name}: outside a section (# == Title ==)`);
    if (comment.length) {
      row = { names: [name], values: [unquote(value)], description: comment.join(' ').trim(), optional: Boolean(commented) };
      section.rows.push(row);
      comment = [];
    } else if (row) {
      row.names.push(name);
      row.values.push(unquote(value));
    } else {
      throw new Error(`${name}: no description (a comment right above it)`);
    }
  }
  return sections;
}

const cell = (text) => text.replace(/\|/g, '\\|');

function valueCell({ values, optional }) {
  if (values.every((value) => value === '')) return '–';
  const shown = values.map((value) => (value === '' ? '–' : `\`${cell(value)}\``)).join(', ');
  return optional ? `${shown} (default)` : shown;
}

/** The Markdown page reference/configuration.md. */
export function renderConfiguration(sections) {
  const lines = [
    '---',
    'description: Every variable of .env.prod, its value in the example and what it does.',
    '---',
    '',
    '# Configuration',
    '',
    '<!-- generated from .env.prod.example by docs/scripts/gen-config.mjs: change the comments there, then npm run gen:config -->',
    '',
    'The configuration is `.env.prod` in the repository folder, a copy of `.env.prod.example`. A change takes effect with `$COMPOSE up -d`. This page is generated from `.env.prod.example` by `npm run gen:config`, so the two always say the same.',
    '',
    'A value marked "(default)" belongs to a variable that is commented out in the example: without it, that value applies.',
  ];
  for (const { title, rows } of sections) {
    lines.push('', `## ${title}`, '', '| Variable | Value in the example | What it does |', '|---|---|---|');
    for (const row of rows) {
      lines.push(`| ${row.names.map((name) => `\`${name}\``).join(', ')} | ${valueCell(row)} | ${cell(row.description)} |`);
    }
  }
  return `${lines.join('\n')}\n`;
}

/** The variables docker-compose.prod.yml takes from .env.prod (`${NAME…}`). */
export function composeVariables(yaml) {
  return new Set([...yaml.matchAll(/\$\{([A-Z_][A-Z0-9_]*)/g)].map(([, name]) => name));
}

/** The keys under `environment:` of one service in docker-compose.prod.yml. */
export function composeServiceEnvironment(yaml, service) {
  const names = new Set();
  let inService = false;
  let inEnvironment = false;
  for (const line of yaml.split(/\r?\n/)) {
    const indent = line.length - line.trimStart().length;
    const text = line.trim();
    if (text === '' || text.startsWith('#')) continue;
    if (indent === 2) {
      inService = text === `${service}:`;
      inEnvironment = false;
    } else if (inService && indent === 4) {
      inEnvironment = text === 'environment:';
    } else if (inService && inEnvironment && indent === 6) {
      const key = /^([A-Z_][A-Z0-9_]*):/.exec(text);
      if (key) names.add(key[1]);
    }
  }
  return names;
}

/** The environment variables the backend's sources read. */
export function backendVariables(sources) {
  const patterns = [
    /process\.env\.([A-Z_][A-Z0-9_]*)/g,
    /process\.env\[["']([A-Z_][A-Z0-9_]*)["']\]/g,
    /config(?:Service)?\.get(?:<[^>]*>)?\(\s*["']([A-Z_][A-Z0-9_]*)["']/g,
    /\bconfig\.([A-Z][A-Z0-9_]+)\b/g,
  ];
  const names = new Set();
  for (const source of sources) {
    for (const pattern of patterns) {
      for (const [, name] of source.matchAll(pattern)) names.add(name);
    }
  }
  return names;
}

/**
 * What is undocumented: a variable docker-compose.prod.yml takes from
 * .env.prod that the example doesn't name, and one the backend reads that
 * production never sets (unless allowed, with a reason).
 */
export function configProblems({ sections, compose, composeBackend, backend, allowed }) {
  const documented = new Set(sections.flatMap((section) => section.rows.flatMap((row) => row.names)));
  const problems = [];
  for (const name of [...compose].sort()) {
    if (!documented.has(name)) problems.push(`${name}: docker-compose.prod.yml takes it from .env.prod, but .env.prod.example does not document it`);
  }
  for (const name of [...backend].sort()) {
    if (!composeBackend.has(name) && !(name in allowed)) {
      problems.push(`${name}: the backend reads it, but docker-compose.prod.yml does not set it (set it, or allow it in check-config.mjs with a reason)`);
    }
  }
  return problems;
}
