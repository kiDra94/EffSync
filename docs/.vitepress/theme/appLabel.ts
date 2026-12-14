// H5 (DOCS_GOALS.md): a label of the app, read from its own language files,
// so the manual names every button as the app does. An unknown key throws,
// which fails the build.

type Messages = { [key: string]: string | Messages };

export function appLabel(messages: Messages, key: string, params: Record<string, string | number> = {}): string {
  let node: string | Messages | undefined = messages;
  for (const part of key.split('.')) {
    node = typeof node === 'object' ? node[part] : undefined;
  }
  if (typeof node !== 'string') throw new Error(`unknown app label "${key}"`);
  // vue-i18n's plural forms "one | many": the first; its literals {'@'}: the character
  const text = node.split(' | ')[0];
  return text
    .replace(/\{'([^']*)'\}/g, '$1')
    .replace(/\{(\w+)\}/g, (match, name: string) => (name in params ? String(params[name]) : match))
    .trim();
}
