---
description: "composables/useCrudDialogs in EffSync's frontend code: its exports and their doc comments."
---

# composables/useCrudDialogs

## Functions

### useCrudDialogs()

```ts
function useCrudDialogs(__namedParameters): object;
```

#147 FE14: the state of a list page's dialogs, shared by the school pages:
the form (`editing`, \{\} for a new entry) and the delete question
(`deleting`), both open until their request is done and showing its error;
`busy` while it runs. `save(data)` and `remove(item)` do the requests,
`error()` reads the store's error (\{ key \} or \{ text \}); `onRemoved(item)`
runs after a delete. `load(work)` keeps whether loading failed.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `__namedParameters` | \{ `error`: `any`; `onRemoved?`: () => `void`; `remove`: `any`; `save`: `any`; `t`: `any`; \} |
| `__namedParameters.error` | `any` |
| `__namedParameters.onRemoved?` | () => `void` |
| `__namedParameters.remove` | `any` |
| `__namedParameters.save` | `any` |
| `__namedParameters.t` | `any` |

#### Returns

`object`

| Name | Type |
| ------ | ------ |
| `askDelete()` | (`item`) => `void` |
| `busy` | `Ref`\<`boolean`, `boolean`\> |
| `confirmDelete()` | () => `Promise`\<`void`\> |
| `deleteError` | `Ref`\<`string`, `string`\> |
| `deleting` | `Ref`\<`null`, `null`\> |
| `editing` | `Ref`\<`null`, `null`\> |
| `formError` | `Ref`\<`string`, `string`\> |
| `load()` | (`work`) => `Promise`\<`void`\> |
| `loadFailed` | `Ref`\<`boolean`, `boolean`\> |
| `openForm()` | (`item`) => `void` |
| `submit()` | (`data`) => `Promise`\<`void`\> |
