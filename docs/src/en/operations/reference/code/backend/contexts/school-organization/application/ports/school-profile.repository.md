---
description: "contexts/school-organization/application/ports/school-profile.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/school-organization/application/ports/school-profile.repository

## Classes

### `abstract` SchoolProfileRepository

The student and teacher profiles of a user and a teacher's assignments
(port; Prisma in infrastructure), for an account deletion.

#### Extended by

- [`PrismaSchoolProfileRepository`](../../infrastructure/persistence/prisma-school-profile.repository.md#prismaschoolprofilerepository)

#### Constructors

##### Constructor

```ts
new SchoolProfileRepository(): SchoolProfileRepository;
```

###### Returns

[`SchoolProfileRepository`](#abstract-schoolprofilerepository)

#### Methods

##### clearSupervisor()

```ts
abstract clearSupervisor(userId): Promise<void>;
```

Takes the user off as supervisor of every teacher.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`void`\>

##### countTeacherAssignments()

```ts
abstract countTeacherAssignments(userId): Promise<number>;
```

Classes headed, classes taught and lesson slots of the teacher.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`number`\>

##### deleteProfiles()

```ts
abstract deleteProfiles(userId): Promise<void>;
```

Deletes the user's student and teacher profiles.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`void`\>

##### lockTeacher()

```ts
abstract lockTeacher(userId): Promise<void>;
```

Locks the teacher row until the unit of work ends.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`void`\>
