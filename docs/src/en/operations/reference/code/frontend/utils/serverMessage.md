---
description: "utils/serverMessage in EffSync's frontend code: its exports and their doc comments."
---

# utils/serverMessage

## Functions

### messageText()

```ts
function messageText(message, t): any;
```

The text of a message kept as `{ key }` (translated with t, so it follows a
language switch) or `{ text }` (from the server); '' without one.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `message` | `any` |
| `t` | `any` |

#### Returns

`any`

***

### serverMessage()

```ts
function serverMessage(error): string | null;
```

#147 FE6: the text of a NestJS validation answer (400): `message` is a list
or a text, German from the backend (decision L3). Null without one.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `error` | `any` |

#### Returns

`string` \| `null`
