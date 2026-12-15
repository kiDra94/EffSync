---
description: "contexts/documents-notes/domain/document-access in EffSync's backend code: its exports and their doc comments."
---

# contexts/documents-notes/domain/document-access

## Interfaces

### Requester

The requester as the rules see them.

#### Properties

| Property | Type |
| ------ | ------ |
| <a id="property-isprivileged"></a> `isPrivileged` | `boolean` |
| <a id="property-isstudent"></a> `isStudent` | `boolean` |
| <a id="property-isteacher"></a> `isTeacher` | `boolean` |
| <a id="property-userid"></a> `userId` | `number` |

## Functions

### isGradeableBy()

```ts
function isGradeableBy(
   document, 
   belongsToStudent, 
   userId
): boolean;
```

A document can be graded by someone other than its uploader, if a student
uploaded it. (The teacher role is checked by the route's RolesGuard, M7.)

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `document` | `DocumentAccessView` |
| `belongsToStudent` | `boolean` |
| `userId` | `number` |

#### Returns

`boolean`

***

### mayAllowResubmit()

```ts
function mayAllowResubmit(belongsToStudent, who): boolean;
```

Only a teacher allows a student a new upload.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `belongsToStudent` | `boolean` |
| `who` | [`Requester`](#requester) |

#### Returns

`boolean`

***

### mayDelete()

```ts
function mayDelete(document, who): boolean;
```

Admin/Superuser delete everything; a teacher their own uploads and the
documents of their own tasks (#179, finding 5); a student their own
uploads. A graded document stays for everyone but Admin/Superuser.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `document` | `DocumentAccessView` |
| `who` | [`Requester`](#requester) |

#### Returns

`boolean`

***

### mayEdit()

```ts
function mayEdit(document, who): boolean;
```

Admin/Superuser edit everything; a teacher the documents of their own tasks;
a student their own ungraded uploads.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `document` | `DocumentAccessView` |
| `who` | [`Requester`](#requester) |

#### Returns

`boolean`

***

### mayGrade()

```ts
function mayGrade(
   document, 
   belongsToStudent, 
   who
): boolean;
```

Whether the requester may grade the document: a teacher, on a student's
submission that isn't their own.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `document` | `DocumentAccessView` |
| `belongsToStudent` | `boolean` |
| `who` | [`Requester`](#requester) |

#### Returns

`boolean`

***

### studentMaySee()

```ts
function studentMaySee(document, userId): boolean;
```

A student sees their own uploads and the ones shared with them.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `document` | `DocumentAccessView` |
| `userId` | `number` |

#### Returns

`boolean`
