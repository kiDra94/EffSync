---
description: "composables/useMentions in EffSync's frontend code: its exports and their doc comments."
---

# composables/useMentions

## Functions

### insertMention()

```ts
function insertMention(
   text, 
   mention, 
   caret, 
   username
): object;
```

Puts "@username " in place of the @word; gives the new text and caret.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `text` | `any` |
| `mention` | `any` |
| `caret` | `any` |
| `username` | `any` |

#### Returns

`object`

| Name | Type |
| ------ | ------ |
| `caret` | `any` |
| `text` | `string` |

***

### matchPeople()

```ts
function matchPeople(people, query): any;
```

The people whose username or name starts with the query, at most 8.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `people` | `any` |
| `query` | `any` |

#### Returns

`any`

***

### mentionablePeople()

```ts
function mentionablePeople(members, myId): object[];
```

The people on a task, from GET /tasks/:id/members (creator, assignee and
members): one entry each, without the writer (D2) and without usernames
the backend couldn't mention (D3).

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `members` | `any` |
| `myId` | `any` |

#### Returns

`object`[]

***

### mentionAt()

```ts
function mentionAt(text, caret): 
  | {
  query: string;
  start: number;
}
  | null;
```

The `@word` being typed at the caret: its start (the @) and the letters after
it, or null. An @ inside a word (an e-mail address) starts no mention.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `text` | `any` |
| `caret` | `any` |

#### Returns

  \| \{
  `query`: `string`;
  `start`: `number`;
\}
  \| `null`
