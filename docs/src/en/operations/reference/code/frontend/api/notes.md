---
description: "api/notes in EffSync's frontend code: its exports and their doc comments."
---

# api/notes

## Functions

### createNote()

```ts
function createNote(noteData): Promise<any>;
```

Creates a note.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `noteData` | `any` |

#### Returns

`Promise`\<`any`\>

***

### deleteNote()

```ts
function deleteNote(note_id): Promise<any>;
```

Deletes a note.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `note_id` | `any` |

#### Returns

`Promise`\<`any`\>

***

### fetchNotes()

```ts
function fetchNotes(): Promise<any[]>;
```

The user's notes, normalized by note id.

#### Returns

`Promise`\<`any`[]\>

***

### shareNote()

```ts
function shareNote(note_id, user_id): Promise<any>;
```

Shares a note with another user.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `note_id` | `any` |
| `user_id` | `any` |

#### Returns

`Promise`\<`any`\>

***

### updateNote()

```ts
function updateNote(note_id, noteData): Promise<any>;
```

Changes a note.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `note_id` | `any` |
| `noteData` | `any` |

#### Returns

`Promise`\<`any`\>
