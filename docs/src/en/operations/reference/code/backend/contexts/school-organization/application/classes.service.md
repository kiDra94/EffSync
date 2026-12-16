---
description: "contexts/school-organization/application/classes.service in EffSync's backend code: its exports and their doc comments."
---

# contexts/school-organization/application/classes.service

## Classes

### ClassesService

Classes and their members (T26, decisions D1 and D2, M36). Admin and
Superuser manage all classes (manage_classes); a teacher changes the
membership of the classes they head or teach (UC-20).

#### Constructors

##### Constructor

```ts
new ClassesService(
   classes, 
   departments, 
   schedules, 
   permissions, 
   unitOfWork
): ClassesService;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `classes` | [`ClassRepository`](ports/class.repository.md#abstract-classrepository) |
| `departments` | [`DepartmentRepository`](ports/school-catalog.repository.md#abstract-departmentrepository) |
| `schedules` | [`ScheduleRepository`](ports/schedule.repository.md#abstract-schedulerepository) |
| `permissions` | [`PermissionsService`](../../identity-access/application/permissions.service.md#permissionsservice) |
| `unitOfWork` | [`UnitOfWork`](../../../shared/application/unit-of-work.md#abstract-unitofwork) |

###### Returns

[`ClassesService`](#classesservice)

#### Methods

##### create()

```ts
create(input): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `input` | [`ClassInput`](school-inputs.md#classinput) & `object` |

###### Returns

`Promise`\<\{
\}\>

##### findAll()

```ts
findAll(): Promise<ClassSummary[]>;
```

###### Returns

`Promise`\<[`ClassSummary`](ports/school-records.md#classsummary)[]\>

##### findAssignable()

```ts
findAssignable(userId): Promise<AssignablePeople>;
```

For class managers and teachers only: the names of all students (review M36).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<[`AssignablePeople`](ports/school-records.md#assignablepeople)\>

##### findOne()

```ts
findOne(id): Promise<ClassDetails>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |

###### Returns

`Promise`\<[`ClassDetails`](ports/school-records.md#classdetails)\>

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
   studentIds, 
   userId
): Promise<ClassDetails>;
```

The class's students become exactly these (they leave their old class).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `studentIds` | `number`[] |
| `userId` | `number` |

###### Returns

`Promise`\<[`ClassDetails`](ports/school-records.md#classdetails)\>

##### replaceTeachers()

```ts
replaceTeachers(
   id, 
   teacherIds, 
   userId
): Promise<ClassDetails>;
```

The class's teachers become exactly these.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `teacherIds` | `number`[] |
| `userId` | `number` |

###### Returns

`Promise`\<[`ClassDetails`](ports/school-records.md#classdetails)\>

##### update()

```ts
update(id, input): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `input` | [`ClassInput`](school-inputs.md#classinput) |

###### Returns

`Promise`\<\{
\}\>
