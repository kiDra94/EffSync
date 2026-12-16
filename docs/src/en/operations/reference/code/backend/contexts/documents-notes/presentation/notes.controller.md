---
description: "contexts/documents-notes/presentation/notes.controller in EffSync's backend code: its exports and their doc comments."
---

# contexts/documents-notes/presentation/notes.controller

## Classes

### NotesController

The routes of /api/notes: the requester's own notes.

#### Constructors

##### Constructor

```ts
new NotesController(notesService): NotesController;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `notesService` | [`NotesService`](../application/notes.service.md#notesservice) |

###### Returns

[`NotesController`](#notescontroller)

#### Methods

##### create()

```ts
create(dto, req): Promise<{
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

| Parameter | Type |
| ------ | ------ |
| `dto` | [`CreateNoteDto`](dto/create-note.dto.md#createnotedto) |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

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
findAll(req, subjectId?): Promise<object[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |
| `subjectId?` | `string` |

###### Returns

`Promise`\<`object`[]\>

##### findOne()

```ts
findOne(noteId, req): Promise<{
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

| Parameter | Type |
| ------ | ------ |
| `noteId` | `number` |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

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
remove(noteId, req): Promise<{
  message: string;
  note_id: number;
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `noteId` | `number` |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<\{
  `message`: `string`;
  `note_id`: `number`;
\}\>

##### update()

```ts
update(
   noteId, 
   req, 
   dto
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

| Parameter | Type |
| ------ | ------ |
| `noteId` | `number` |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |
| `dto` | [`UpdateNoteDto`](dto/update-note.dto.md#updatenotedto) |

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
