---
description: "contexts/documents-notes/infrastructure/persistence/prisma-note.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/documents-notes/infrastructure/persistence/prisma-note.repository

## Classes

### PrismaNoteRepository

Notes on Prisma: the queries NotesService made before M19.

#### Extends

- [`NoteRepository`](../../application/ports/note.repository.md#abstract-noterepository)

#### Constructors

##### Constructor

```ts
new PrismaNoteRepository(unitOfWork): PrismaNoteRepository;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `unitOfWork` | [`PrismaUnitOfWork`](../../../../shared/infrastructure/prisma/prisma-unit-of-work.md#prismaunitofwork) |

###### Returns

[`PrismaNoteRepository`](#prismanoterepository)

###### Overrides

[`NoteRepository`](../../application/ports/note.repository.md#abstract-noterepository).[`constructor`](../../application/ports/note.repository.md#constructor)

#### Methods

##### create()

```ts
create(
   data, 
   userId, 
   includeRelations
): Prisma__notesClient<{
}, never, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `data` | [`NoteData`](../../application/ports/note.repository.md#notedata) |
| `userId` | `number` |
| `includeRelations` | `boolean` |

###### Returns

`Prisma__notesClient`\<\{
\}, `never`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`NoteRepository`](../../application/ports/note.repository.md#abstract-noterepository).[`create`](../../application/ports/note.repository.md#create)

##### delete()

```ts
delete(noteId): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `noteId` | `number` |

###### Returns

`Promise`\<`void`\>

###### Overrides

[`NoteRepository`](../../application/ports/note.repository.md#abstract-noterepository).[`delete`](../../application/ports/note.repository.md#delete)

##### findAllOf()

```ts
findAllOf(
   userId, 
   subjectId, 
   includeRelations
): PrismaPromise<object[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `subjectId` | `number` \| `undefined` |
| `includeRelations` | `boolean` |

###### Returns

`PrismaPromise`\<`object`[]\>

###### Overrides

[`NoteRepository`](../../application/ports/note.repository.md#abstract-noterepository).[`findAllOf`](../../application/ports/note.repository.md#findallof)

##### findOwn()

```ts
findOwn(
   noteId, 
   userId, 
   includeRelations
): Prisma__notesClient<
  | {
}
| null, null, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `noteId` | `number` |
| `userId` | `number` |
| `includeRelations` | `boolean` |

###### Returns

`Prisma__notesClient`\<
  \| \{
\}
  \| `null`, `null`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`NoteRepository`](../../application/ports/note.repository.md#abstract-noterepository).[`findOwn`](../../application/ports/note.repository.md#findown)

##### findPriorityIdByNames()

```ts
findPriorityIdByNames(names): Promise<number | null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `names` | `string`[] |

###### Returns

`Promise`\<`number` \| `null`\>

###### Overrides

[`NoteRepository`](../../application/ports/note.repository.md#abstract-noterepository).[`findPriorityIdByNames`](../../application/ports/note.repository.md#findpriorityidbynames)

##### subjectExists()

```ts
subjectExists(subjectId): Promise<boolean>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `subjectId` | `number` |

###### Returns

`Promise`\<`boolean`\>

###### Overrides

[`NoteRepository`](../../application/ports/note.repository.md#abstract-noterepository).[`subjectExists`](../../application/ports/note.repository.md#subjectexists)

##### update()

```ts
update(
   noteId, 
   data, 
   includeRelations
): Prisma__notesClient<{
}, never, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `noteId` | `number` |
| `data` | `Partial`\<[`NoteData`](../../application/ports/note.repository.md#notedata)\> |
| `includeRelations` | `boolean` |

###### Returns

`Prisma__notesClient`\<\{
\}, `never`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`NoteRepository`](../../application/ports/note.repository.md#abstract-noterepository).[`update`](../../application/ports/note.repository.md#update)
