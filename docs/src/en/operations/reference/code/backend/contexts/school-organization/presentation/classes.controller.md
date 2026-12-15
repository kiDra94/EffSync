---
description: "contexts/school-organization/presentation/classes.controller in EffSync's backend code: its exports and their doc comments."
---

# contexts/school-organization/presentation/classes.controller

## Classes

### ClassesController

The routes of /api/classes: the classes, their students and teachers.

#### Constructors

##### Constructor

```ts
new ClassesController(classesService): ClassesController;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `classesService` | [`ClassesService`](../application/classes.service.md#classesservice) |

###### Returns

[`ClassesController`](#classescontroller)

#### Methods

##### create()

```ts
create(createClassDto): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `createClassDto` | [`CreateClassDto`](dto/create-class.dto.md#createclassdto) |

###### Returns

`Promise`\<\{
\}\>

##### findAll()

```ts
findAll(): Promise<ClassSummary[]>;
```

###### Returns

`Promise`\<[`ClassSummary`](../application/ports/school-records.md#classsummary)[]\>

##### findAssignable()

```ts
findAssignable(req): Promise<AssignablePeople>;
```

The students and teachers a class can get (names only; staff only).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<[`AssignablePeople`](../application/ports/school-records.md#assignablepeople)\>

##### findOne()

```ts
findOne(id): Promise<ClassDetails>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |

###### Returns

`Promise`\<[`ClassDetails`](../application/ports/school-records.md#classdetails)\>

##### remove()

```ts
remove(id): Promise<{
  class_id: number;
  message: string;
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |

###### Returns

`Promise`\<\{
  `class_id`: `number`;
  `message`: `string`;
\}\>

##### replaceStudents()

```ts
replaceStudents(
   id, 
   dto, 
   req
): Promise<ClassDetails>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `dto` | [`ReplaceClassStudentsDto`](dto/class-members.dto.md#replaceclassstudentsdto) |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<[`ClassDetails`](../application/ports/school-records.md#classdetails)\>

##### replaceTeachers()

```ts
replaceTeachers(
   id, 
   dto, 
   req
): Promise<ClassDetails>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `dto` | [`ReplaceClassTeachersDto`](dto/class-members.dto.md#replaceclassteachersdto) |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<[`ClassDetails`](../application/ports/school-records.md#classdetails)\>

##### update()

```ts
update(id, updateClassDto): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `updateClassDto` | [`UpdateClassDto`](dto/update-class.dto.md#updateclassdto) |

###### Returns

`Promise`\<\{
\}\>
