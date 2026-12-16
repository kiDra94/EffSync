// #180 O5 (OPS_DOCS_GOALS.md, E1, E8): the code reference's rules. Every
// exported class, function, type, interface, enum and variable has a doc
// comment; their methods and properties only where the name doesn't say it
// all (the user's decision E8), so TypeDoc's own notDocumented, which would
// demand every method too, is off.

import { ReflectionKind } from 'typedoc';

const EXPORTS =
  ReflectionKind.Class |
  ReflectionKind.Function |
  ReflectionKind.Interface |
  ReflectionKind.TypeAlias |
  ReflectionKind.Enum |
  ReflectionKind.Variable;

// a function's comment sits on its signature
const documented = (reflection) =>
  reflection.hasComment() || (reflection.signatures ?? []).some((signature) => signature.hasComment());

/** The exports without a doc comment, as "module.Name (Kind)", sorted. */
export function undocumentedExports(project) {
  return project
    .getReflectionsByKind(EXPORTS)
    .filter((reflection) => !documented(reflection))
    .map((reflection) => `${reflection.getFullName()} (${ReflectionKind.singularString(reflection.kind)})`)
    .sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }));
}

/** What regenerating changed, between two maps of path to content. */
export function treeChanges(before, after) {
  const changes = [];
  for (const [path, content] of before) {
    if (!after.has(path)) changes.push(`${path} is gone`);
    else if (after.get(path) !== content) changes.push(`${path} changed`);
  }
  for (const path of after.keys()) {
    if (!before.has(path)) changes.push(`${path} is new`);
  }
  return changes.sort();
}

/**
 * A generated page as VitePress serves it: a description for the search and
 * check:pages, and the table anchors in the form TypeDoc's links use
 * (`#property-parent-task-id`, where the table says `property-parent_task_id`).
 */
export function finishPage(side, path, content) {
  if (!path.endsWith('.md')) return content;
  const module = path.replace(/\.md$/, '');
  const description =
    module === 'index'
      ? `EffSync's ${side} code: the modules and their doc comments.`
      : `${module} in EffSync's ${side} code: its exports and their doc comments.`;
  const body = content.replace(/<a id="([^"]+)"><\/a>/g, (_, id) => `<a id="${id.replace(/[_-]+/g, '-')}"></a>`);
  return `---\ndescription: ${JSON.stringify(description)}\n---\n\n${body}`;
}
