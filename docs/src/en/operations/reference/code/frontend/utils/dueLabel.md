---
description: "utils/dueLabel in EffSync's frontend code: its exports and their doc comments."
---

# utils/dueLabel

## Functions

### dueLabel()

```ts
function dueLabel(deadline, __namedParameters?): 
  | {
  icon: string;
  key: string;
  n?: undefined;
  tone: string;
}
  | {
  icon: string;
  key: string;
  n: number;
  tone: string;
}
  | null;
```

\{ key, n?, tone, icon \} for a deadline (translate with t(key, n)), or null
when no chip is needed: no deadline, a finished task, or more than a week
ahead. Red today, tomorrow and when overdue; amber for 2 to 7 days.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `deadline` | `any` |
| `__namedParameters?` | \{ `done?`: `boolean`; `now?`: `Date`; \} |
| `__namedParameters.done?` | `boolean` |
| `__namedParameters.now?` | `Date` |

#### Returns

  \| \{
  `icon`: `string`;
  `key`: `string`;
  `n?`: `undefined`;
  `tone`: `string`;
\}
  \| \{
  `icon`: `string`;
  `key`: `string`;
  `n`: `number`;
  `tone`: `string`;
\}
  \| `null`

***

### formatDeadline()

```ts
function formatDeadline(deadline, language): string;
```

#147 FE9: the deadline box's date with the year (formatDue with \{ year: true \}).

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `deadline` | `any` |
| `language` | `any` |

#### Returns

`string`

***

### formatDue()

```ts
function formatDue(
   deadline, 
   language?, 
   __namedParameters?
): string;
```

German "Mi, 18.11., 23:59" (the approved images), English "Wed 18 Nov, 23:59",
with \{ year: true \} "Mi, 18.11.2026, 23:59" (#147 FE9), or the "no deadline" text.

#### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `deadline` | `any` | `undefined` |
| `language?` | `"en"` \| `"de"` | `i18n.global.locale.value` |
| `__namedParameters?` | \{ `year?`: `boolean`; \} | `{}` |
| `__namedParameters.year?` | `boolean` | `false` |

#### Returns

`string`
