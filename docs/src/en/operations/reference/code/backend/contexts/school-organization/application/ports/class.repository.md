---
description: "contexts/school-organization/application/ports/class.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/school-organization/application/ports/class.repository

## Classes

### `abstract` ClassRepository

Classes and their members (port; Prisma in infrastructure).

#### Extended by

- [`PrismaClassRepository`](../../infrastructure/persistence/prisma-class.repository.md#prismaclassrepository)

#### Constructors

##### Constructor

```ts
new ClassRepository(): ClassRepository;
```

###### Returns

[`ClassRepository`](#abstract-classrepository)

#### Methods

##### create()

```ts
abstract create(data): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `data` | [`ClassInput`](../school-inputs.md#classinput) & `object` |

###### Returns

`Promise`\<\{
\}\>

##### delete()

```ts
abstract delete(classId): Promise<boolean>;
```

Deletes the class with its student and teacher assignments in one
transaction of its own; false if other rows still refer to it (e.g. a
class chat).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `classId` | `number` |

###### Returns

`Promise`\<`boolean`\>

##### exists()

```ts
abstract exists(classId): Promise<boolean>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `classId` | `number` |

###### Returns

`Promise`\<`boolean`\>

##### findAll()

```ts
abstract findAll(): Promise<ClassSummary[]>;
```

###### Returns

`Promise`\<[`ClassSummary`](school-records.md#classsummary)[]\>

##### findAssignable()

```ts
abstract findAssignable(): Promise<AssignablePeople>;
```

###### Returns

`Promise`\<[`AssignablePeople`](school-records.md#assignablepeople)\>

##### findDetails()

```ts
abstract findDetails(classId): Promise<ClassDetails | null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `classId` | `number` |

###### Returns

`Promise`\<[`ClassDetails`](school-records.md#classdetails) \| `null`\>

##### findStudents()

```ts
abstract findStudents(userIds): Promise<object[]>;
```

Of the given user IDs, those with a student profile, with their class.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userIds` | `number`[] |

###### Returns

`Promise`\<`object`[]\>

##### findTeacherIds()

```ts
abstract findTeacherIds(userIds): Promise<number[]>;
```

Of the given user IDs, those with a teacher profile.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userIds` | `number`[] |

###### Returns

`Promise`\<`number`[]\>

##### isTeacherOf()

```ts
abstract isTeacherOf(classId, userId): Promise<boolean>;
```

Heads the class or teaches it (classes_teachers).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `classId` | `number` |
| `userId` | `number` |

###### Returns

`Promise`\<`boolean`\>

##### replaceStudents()

```ts
abstract replaceStudents(classId, studentIds): Promise<void>;
```

The class's students are exactly these (others leave it).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `classId` | `number` |
| `studentIds` | `number`[] |

###### Returns

`Promise`\<`void`\>

##### replaceTeachers()

```ts
abstract replaceTeachers(classId, teacherIds): Promise<void>;
```

The class's teachers are exactly these.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `classId` | `number` |
| `teacherIds` | `number`[] |

###### Returns

`Promise`\<`void`\>

##### update()

```ts
abstract update(classId, data): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `classId` | `number` |
| `data` | [`ClassInput`](../school-inputs.md#classinput) |

###### Returns

`Promise`\<\{
\}\>
