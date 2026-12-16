---
description: "composables/useTaskThread in EffSync's frontend code: its exports and their doc comments."
---

# composables/useTaskThread

## Functions

### authorOf()

```ts
function authorOf(item, t): any;
```

The author's name, or a deleted account's placeholder (t: comments.deletedUser).

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `item` | `any` |
| `t` | `any` |

#### Returns

`any`

***

### dateOf()

```ts
function dateOf(item, language): string;
```

The date and time in the UI's language (#147 FE9 review).

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `item` | `any` |
| `language` | `any` |

#### Returns

`string`

***

### useTaskThread()

```ts
function useTaskThread(__namedParameters): object;
```

A task's list with a form that adds to it: the comments and the grading
remarks (T09, T74, decision Q16, M27; review M27: one copy of the logic).
`load` and `add` are the store's calls; a 403 on loading calls `onForbidden`
instead of showing an error, if given.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `__namedParameters` | \{ `add`: `any`; `load`: `any`; `loadError`: `any`; `onForbidden`: `any`; `saveError`: `any`; \} |
| `__namedParameters.add` | `any` |
| `__namedParameters.load` | `any` |
| `__namedParameters.loadError` | `any` |
| `__namedParameters.onForbidden` | `any` |
| `__namedParameters.saveError` | `any` |

#### Returns

`object`

| Name | Type |
| ------ | ------ |
| `canSend` | `ComputedRef`\<`boolean`\> |
| `draft` | `Ref`\<`string`, `string`\> |
| `error` | `Ref`\<`string`, `string`\> |
| `items` | `Ref`\<`never`[], `never`[]\> |
| `send()` | () => `Promise`\<`void`\> |
