---
description: "contexts/school-organization/infrastructure/persistence/prisma-class.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/school-organization/infrastructure/persistence/prisma-class.repository

## Classes

### PrismaClassRepository

Classes and their members on Prisma (M36).

#### Extends

- [`ClassRepository`](../../application/ports/class.repository.md#abstract-classrepository)

#### Constructors

##### Constructor

```ts
new PrismaClassRepository(unitOfWork): PrismaClassRepository;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `unitOfWork` | [`PrismaUnitOfWork`](../../../../shared/infrastructure/prisma/prisma-unit-of-work.md#prismaunitofwork) |

###### Returns

[`PrismaClassRepository`](#prismaclassrepository)

###### Overrides

[`ClassRepository`](../../application/ports/class.repository.md#abstract-classrepository).[`constructor`](../../application/ports/class.repository.md#constructor)

#### Methods

##### create()

```ts
create(data): Prisma__classesClient<{
}, never, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `data` | [`ClassInput`](../../application/school-inputs.md#classinput) & `object` |

###### Returns

`Prisma__classesClient`\<\{
\}, `never`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`ClassRepository`](../../application/ports/class.repository.md#abstract-classrepository).[`create`](../../application/ports/class.repository.md#create)

##### delete()

```ts
delete(classId): Promise<boolean>;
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

###### Overrides

[`ClassRepository`](../../application/ports/class.repository.md#abstract-classrepository).[`delete`](../../application/ports/class.repository.md#delete)

##### exists()

```ts
exists(classId): Promise<boolean>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `classId` | `number` |

###### Returns

`Promise`\<`boolean`\>

###### Overrides

[`ClassRepository`](../../application/ports/class.repository.md#abstract-classrepository).[`exists`](../../application/ports/class.repository.md#exists)

##### findAll()

```ts
findAll(): Promise<object[]>;
```

###### Returns

`Promise`\<`object`[]\>

###### Overrides

[`ClassRepository`](../../application/ports/class.repository.md#abstract-classrepository).[`findAll`](../../application/ports/class.repository.md#findall)

##### findAssignable()

```ts
findAssignable(): Promise<{
  students: object[];
  teachers: object[];
}>;
```

###### Returns

`Promise`\<\{
  `students`: `object`[];
  `teachers`: `object`[];
\}\>

###### Overrides

[`ClassRepository`](../../application/ports/class.repository.md#abstract-classrepository).[`findAssignable`](../../application/ports/class.repository.md#findassignable)

##### findDetails()

```ts
findDetails(classId): Promise<
  | {
  department:   | {
     department_id: number;
     name: string | null;
   }
     | null;
  head_teacher:   | {
     firstname: string;
     lastname: string;
     user_id: number;
     username: string;
   }
     | null;
  schedule:   | {
     name: string | null;
     schedule_id: number;
     valid_from: Date | null;
     valid_to: Date | null;
   }
     | null;
  students: object[];
  teachers: object[];
}
| null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `classId` | `number` |

###### Returns

`Promise`\<
  \| \{
  `department`:   \| \{
     `department_id`: `number`;
     `name`: `string` \| `null`;
   \}
     \| `null`;
  `head_teacher`:   \| \{
     `firstname`: `string`;
     `lastname`: `string`;
     `user_id`: `number`;
     `username`: `string`;
   \}
     \| `null`;
  `schedule`:   \| \{
     `name`: `string` \| `null`;
     `schedule_id`: `number`;
     `valid_from`: `Date` \| `null`;
     `valid_to`: `Date` \| `null`;
   \}
     \| `null`;
  `students`: `object`[];
  `teachers`: `object`[];
\}
  \| `null`\>

###### Overrides

[`ClassRepository`](../../application/ports/class.repository.md#abstract-classrepository).[`findDetails`](../../application/ports/class.repository.md#finddetails)

##### findStudents()

```ts
findStudents(userIds): PrismaPromise<object[]>;
```

Of the given user IDs, those with a student profile, with their class.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userIds` | `number`[] |

###### Returns

`PrismaPromise`\<`object`[]\>

###### Overrides

[`ClassRepository`](../../application/ports/class.repository.md#abstract-classrepository).[`findStudents`](../../application/ports/class.repository.md#findstudents)

##### findTeacherIds()

```ts
findTeacherIds(userIds): Promise<number[]>;
```

Of the given user IDs, those with a teacher profile.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userIds` | `number`[] |

###### Returns

`Promise`\<`number`[]\>

###### Overrides

[`ClassRepository`](../../application/ports/class.repository.md#abstract-classrepository).[`findTeacherIds`](../../application/ports/class.repository.md#findteacherids)

##### isTeacherOf()

```ts
isTeacherOf(classId, userId): Promise<boolean>;
```

Heads the class or teaches it (classes_teachers).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `classId` | `number` |
| `userId` | `number` |

###### Returns

`Promise`\<`boolean`\>

###### Overrides

[`ClassRepository`](../../application/ports/class.repository.md#abstract-classrepository).[`isTeacherOf`](../../application/ports/class.repository.md#isteacherof)

##### replaceStudents()

```ts
replaceStudents(classId, studentIds): Promise<void>;
```

The class's students are exactly these (others leave it).

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `classId` | `number` |
| `studentIds` | `number`[] |

###### Returns

`Promise`\<`void`\>

###### Overrides

[`ClassRepository`](../../application/ports/class.repository.md#abstract-classrepository).[`replaceStudents`](../../application/ports/class.repository.md#replacestudents)

##### replaceTeachers()

```ts
replaceTeachers(classId, teacherIds): Promise<void>;
```

The class's teachers are exactly these.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `classId` | `number` |
| `teacherIds` | `number`[] |

###### Returns

`Promise`\<`void`\>

###### Overrides

[`ClassRepository`](../../application/ports/class.repository.md#abstract-classrepository).[`replaceTeachers`](../../application/ports/class.repository.md#replaceteachers)

##### update()

```ts
update(classId, data): Prisma__classesClient<{
}, never, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `classId` | `number` |
| `data` | [`ClassInput`](../../application/school-inputs.md#classinput) |

###### Returns

`Prisma__classesClient`\<\{
\}, `never`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`ClassRepository`](../../application/ports/class.repository.md#abstract-classrepository).[`update`](../../application/ports/class.repository.md#update)
