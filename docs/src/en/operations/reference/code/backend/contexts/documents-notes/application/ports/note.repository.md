---
description: "contexts/documents-notes/application/ports/note.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/documents-notes/application/ports/note.repository

## Classes

### `abstract` NoteRepository

Personal notes (port); the queries NotesService made before M19.

#### Extended by

- [`PrismaNoteRepository`](../../infrastructure/persistence/prisma-note.repository.md#prismanoterepository)

#### Constructors

##### Constructor

```ts
new NoteRepository(): NoteRepository;
```

###### Returns

[`NoteRepository`](#abstract-noterepository)

#### Methods

##### create()

```ts
abstract create(
   data, 
   userId, 
   includeRelations
): Promise<NoteRow>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `data` | [`NoteData`](#notedata) |
| `userId` | `number` |
| `includeRelations` | `boolean` |

###### Returns

`Promise`\<[`NoteRow`](#noterow)\>

##### delete()

```ts
abstract delete(noteId): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `noteId` | `number` |

###### Returns

`Promise`\<`void`\>

##### findAllOf()

```ts
abstract findAllOf(
   userId, 
   subjectId, 
   includeRelations
): Promise<NoteRow[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `subjectId` | `number` \| `undefined` |
| `includeRelations` | `boolean` |

###### Returns

`Promise`\<[`NoteRow`](#noterow)[]\>

##### findOwn()

```ts
abstract findOwn(
   noteId, 
   userId, 
   includeRelations
): Promise<NoteRow | null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `noteId` | `number` |
| `userId` | `number` |
| `includeRelations` | `boolean` |

###### Returns

`Promise`\<[`NoteRow`](#noterow) \| `null`\>

##### findPriorityIdByNames()

```ts
abstract findPriorityIdByNames(names): Promise<number | null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `names` | `string`[] |

###### Returns

`Promise`\<`number` \| `null`\>

##### subjectExists()

```ts
abstract subjectExists(subjectId): Promise<boolean>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `subjectId` | `number` |

###### Returns

`Promise`\<`boolean`\>

##### update()

```ts
abstract update(
   noteId, 
   data, 
   includeRelations
): Promise<NoteRow>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `noteId` | `number` |
| `data` | `Partial`\<[`NoteData`](#notedata)\> |
| `includeRelations` | `boolean` |

###### Returns

`Promise`\<[`NoteRow`](#noterow)\>

## Type Aliases

### NoteData

```ts
type NoteData = Omit<Prisma.notesUncheckedCreateInput, "note_id" | "created_by" | "created_at">;
```

A note's fields as they are stored; the creator and the time come from the
repository.

***

### NoteRow

```ts
type NoteRow = NoteRecord & Partial<Omit<NoteWithRelations, keyof NoteRecord>>;
```

A note read with or without its relations (`includeRelations`).
