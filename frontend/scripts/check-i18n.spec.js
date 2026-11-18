// @vitest-environment node
import { flattenKeys, compareLocales, findUnusedKeys, staleBaselineEntries } from './check-i18n.mjs';

// FE4 (decisions L1-L3): both languages have the same keys, every key is used,
// and the list of files that still have raw text only shrinks
describe('check-i18n', () => {
  it('flattens nested messages to dotted keys', () => {
    expect(flattenKeys({ a: { b: 'x', c: { d: 'y' } }, e: 'z' })).toEqual(['a.b', 'a.c.d', 'e']);
  });

  it('finds keys missing in either language', () => {
    const result = compareLocales({ a: 'x', b: 'y' }, { a: 'x', c: 'z' });
    expect(result).toEqual({ missingInEn: ['b'], missingInDe: ['c'] });
  });

  it('finds keys no source file mentions', () => {
    const sources = [
      "const label = t('status.todo')",
      '<p>{{ $t("due.none") }}</p>',
      "labelKey: 'priority.low'",
    ];
    expect(findUnusedKeys(['status.todo', 'due.none', 'priority.low', 'priority.mid'], sources)).toEqual(['priority.mid']);
  });

  it('does not count a key that is only the start of a longer one', () => {
    expect(findUnusedKeys(['due'], ["t('due.none')"])).toEqual(['due']);
  });

  it('reports baseline files that have no raw text any more', () => {
    expect(staleBaselineEntries(['views/A.vue', 'views/B.vue'], ['views/A.vue'])).toEqual(['views/B.vue']);
  });
});
