---
description: "contexts/documents-notes/application/document-access.service in EffSync's backend code: its exports and their doc comments."
---

# contexts/documents-notes/application/document-access.service

## Classes

### DocumentAccessService

Who the requester is and which documents they reach (T96), shared by the
document use cases. The role name comes from the JWT (first role, lower
case); where it isn't enough, the DB roles and the student profile decide.

#### Constructors

##### Constructor

```ts
new DocumentAccessService(documents): DocumentAccessService;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `documents` | [`DocumentRepository`](ports/document.repository.md#abstract-documentrepository) |

###### Returns

[`DocumentAccessService`](#documentaccessservice)

#### Methods

##### accessLevel()

```ts
accessLevel(
   documentId, 
   userId, 
   role?, 
   __namedParameters?
): Promise<"full" | "chat" | null>;
```

How the user reaches a document: "full" by the rules of T96 (Admin and
Superuser read all; teachers all but those of tasks they don't see, #174
SR8; a student their own and shared ones; others also those of their
tasks and notes), "chat" only because it was sent in a chat room they are
an active member of (#147 FE12, K12), or null.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `documentId` | `number` |
| `userId` | `number` |
| `role?` | `string` |
| `__namedParameters?` | \{ `viaChat?`: `boolean`; \} |
| `__namedParameters.viaChat?` | `boolean` |

###### Returns

`Promise`\<`"full"` \| `"chat"` \| `null`\>

##### assertAccess()

```ts
assertAccess(
   documentId, 
   userId, 
   role?
): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `documentId` | `number` |
| `userId` | `number` |
| `role?` | `string` |

###### Returns

`Promise`\<`void`\>

##### assertTaskLinkable()

```ts
assertTaskLinkable(
   taskId, 
   userId, 
   role?
): Promise<{
  assigned_to: number | null;
  created_by: number;
  task_id: number;
  task_members: object[];
}>;
```

A teacher links to any task; others only to their own, assigned or member tasks.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `taskId` | `number` |
| `userId` | `number` |
| `role?` | `string` |

###### Returns

`Promise`\<\{
  `assigned_to`: `number` \| `null`;
  `created_by`: `number`;
  `task_id`: `number`;
  `task_members`: `object`[];
\}\>

##### belongsToStudent()

```ts
belongsToStudent(document): boolean;
```

The uploader has the Student role or a student profile.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `document` | `Pick`\<[`DocumentWithRelations`](ports/document-records.md#documentwithrelations), `"users"`\> |

###### Returns

`boolean`

##### canAccess()

```ts
canAccess(
   documentId, 
   userId, 
   role?, 
   options?
): Promise<boolean>;
```

Whether the user reaches the document; `viaChat: false` leaves the room grant out (FE12 review).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `documentId` | `number` |
| `userId` | `number` |
| `role?` | `string` |
| `options?` | \{ `viaChat?`: `boolean`; \} |
| `options.viaChat?` | `boolean` |

###### Returns

`Promise`\<`boolean`\>

##### getDocument()

```ts
getDocument(documentId): Promise<object & object>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `documentId` | `number` |

###### Returns

`Promise`\<`object` & `object`\>

##### isStudentContext()

```ts
isStudentContext(userId, role?): Promise<boolean>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `role?` | `string` |

###### Returns

`Promise`\<`boolean`\>

##### requester()

```ts
requester(userId, role?): Requester;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `role?` | `string` |

###### Returns

[`Requester`](../domain/document-access.md#requester)

##### scope()

```ts
scope(userId, role?): Promise<DocumentScope>;
```

Which documents the user reaches (DocumentScope). A student context
comes first; the role from the JWT counts if it is a staff role, else
the DB roles decide.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `role?` | `string` |

###### Returns

`Promise`\<[`DocumentScope`](ports/document-records.md#documentscope)\>
