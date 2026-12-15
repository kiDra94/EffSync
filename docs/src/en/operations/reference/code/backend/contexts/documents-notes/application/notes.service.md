---
description: "contexts/documents-notes/application/notes.service in EffSync's backend code: its exports and their doc comments."
---

# contexts/documents-notes/application/notes.service

## Classes

### NotesService

A user's personal notes: only the author reads and changes them.

#### Constructors

##### Constructor

```ts
new NotesService(notes, unitOfWork): NotesService;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `notes` | [`NoteRepository`](ports/note.repository.md#abstract-noterepository) |
| `unitOfWork` | [`UnitOfWork`](../../../shared/application/unit-of-work.md#abstract-unitofwork) |

###### Returns

[`NotesService`](#notesservice)

#### Methods

##### create()

```ts
create(
   input, 
   userId, 
   includeRelations?
): Promise<{
  priorities?:   | {
     name: string | null;
     priority_id: number;
   }
     | null;
  priority: PriorityLevel | null;
  subjects?:   | {
     name: string | null;
     short_name: string | null;
     subject_id: number;
   }
     | null;
  users?:   | {
     email: string;
     firstname: string;
     lastname: string;
     user_id: number;
     username: string;
   }
     | null;
}>;
```

###### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `input` | `NoteInput` | `undefined` |
| `userId` | `number` | `undefined` |
| `includeRelations?` | `boolean` | `true` |

###### Returns

`Promise`\<\{
  `priorities?`:   \| \{
     `name`: `string` \| `null`;
     `priority_id`: `number`;
   \}
     \| `null`;
  `priority`: `PriorityLevel` \| `null`;
  `subjects?`:   \| \{
     `name`: `string` \| `null`;
     `short_name`: `string` \| `null`;
     `subject_id`: `number`;
   \}
     \| `null`;
  `users?`:   \| \{
     `email`: `string`;
     `firstname`: `string`;
     `lastname`: `string`;
     `user_id`: `number`;
     `username`: `string`;
   \}
     \| `null`;
\}\>

##### findAll()

```ts
findAll(
   userId, 
   subjectId?, 
   includeRelations?
): Promise<object[]>;
```

###### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `userId` | `number` | `undefined` |
| `subjectId?` | `number` | `undefined` |
| `includeRelations?` | `boolean` | `true` |

###### Returns

`Promise`\<`object`[]\>

##### findOne()

```ts
findOne(
   noteId, 
   userId, 
   includeRelations?
): Promise<{
  priorities?:   | {
     name: string | null;
     priority_id: number;
   }
     | null;
  priority: PriorityLevel | null;
  subjects?:   | {
     name: string | null;
     short_name: string | null;
     subject_id: number;
   }
     | null;
  users?:   | {
     email: string;
     firstname: string;
     lastname: string;
     user_id: number;
     username: string;
   }
     | null;
}>;
```

###### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `noteId` | `number` | `undefined` |
| `userId` | `number` | `undefined` |
| `includeRelations?` | `boolean` | `true` |

###### Returns

`Promise`\<\{
  `priorities?`:   \| \{
     `name`: `string` \| `null`;
     `priority_id`: `number`;
   \}
     \| `null`;
  `priority`: `PriorityLevel` \| `null`;
  `subjects?`:   \| \{
     `name`: `string` \| `null`;
     `short_name`: `string` \| `null`;
     `subject_id`: `number`;
   \}
     \| `null`;
  `users?`:   \| \{
     `email`: `string`;
     `firstname`: `string`;
     `lastname`: `string`;
     `user_id`: `number`;
     `username`: `string`;
   \}
     \| `null`;
\}\>

##### remove()

```ts
remove(noteId, userId): Promise<{
  message: string;
  note_id: number;
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `noteId` | `number` |
| `userId` | `number` |

###### Returns

`Promise`\<\{
  `message`: `string`;
  `note_id`: `number`;
\}\>

##### update()

```ts
update(
   noteId, 
   userId, 
   input, 
   includeRelations?
): Promise<{
  priorities?:   | {
     name: string | null;
     priority_id: number;
   }
     | null;
  priority: PriorityLevel | null;
  subjects?:   | {
     name: string | null;
     short_name: string | null;
     subject_id: number;
   }
     | null;
  users?:   | {
     email: string;
     firstname: string;
     lastname: string;
     user_id: number;
     username: string;
   }
     | null;
}>;
```

###### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `noteId` | `number` | `undefined` |
| `userId` | `number` | `undefined` |
| `input` | `Partial`\<`NoteInput`\> | `undefined` |
| `includeRelations?` | `boolean` | `true` |

###### Returns

`Promise`\<\{
  `priorities?`:   \| \{
     `name`: `string` \| `null`;
     `priority_id`: `number`;
   \}
     \| `null`;
  `priority`: `PriorityLevel` \| `null`;
  `subjects?`:   \| \{
     `name`: `string` \| `null`;
     `short_name`: `string` \| `null`;
     `subject_id`: `number`;
   \}
     \| `null`;
  `users?`:   \| \{
     `email`: `string`;
     `firstname`: `string`;
     `lastname`: `string`;
     `user_id`: `number`;
     `username`: `string`;
   \}
     \| `null`;
\}\>
