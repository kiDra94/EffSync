---
description: "contexts/school-organization/infrastructure/persistence/prisma-school-profile.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/school-organization/infrastructure/persistence/prisma-school-profile.repository

## Classes

### PrismaSchoolProfileRepository

Profiles on Prisma: the queries PrismaUserRepository made before M22.

#### Extends

- [`SchoolProfileRepository`](../../application/ports/school-profile.repository.md#abstract-schoolprofilerepository)

#### Constructors

##### Constructor

```ts
new PrismaSchoolProfileRepository(unitOfWork): PrismaSchoolProfileRepository;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `unitOfWork` | [`PrismaUnitOfWork`](../../../../shared/infrastructure/prisma/prisma-unit-of-work.md#prismaunitofwork) |

###### Returns

[`PrismaSchoolProfileRepository`](#prismaschoolprofilerepository)

###### Overrides

[`SchoolProfileRepository`](../../application/ports/school-profile.repository.md#abstract-schoolprofilerepository).[`constructor`](../../application/ports/school-profile.repository.md#constructor)

#### Methods

##### clearSupervisor()

```ts
clearSupervisor(userId): Promise<void>;
```

Takes the user off as supervisor of every teacher.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`void`\>

###### Overrides

[`SchoolProfileRepository`](../../application/ports/school-profile.repository.md#abstract-schoolprofilerepository).[`clearSupervisor`](../../application/ports/school-profile.repository.md#clearsupervisor)

##### countTeacherAssignments()

```ts
countTeacherAssignments(userId): Promise<number>;
```

Classes headed, classes taught and lesson slots of the teacher.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`number`\>

###### Overrides

[`SchoolProfileRepository`](../../application/ports/school-profile.repository.md#abstract-schoolprofilerepository).[`countTeacherAssignments`](../../application/ports/school-profile.repository.md#countteacherassignments)

##### deleteProfiles()

```ts
deleteProfiles(userId): Promise<void>;
```

Deletes the user's student and teacher profiles.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`void`\>

###### Overrides

[`SchoolProfileRepository`](../../application/ports/school-profile.repository.md#abstract-schoolprofilerepository).[`deleteProfiles`](../../application/ports/school-profile.repository.md#deleteprofiles)

##### lockTeacher()

```ts
lockTeacher(userId): Promise<void>;
```

Locks the teacher row until the unit of work ends.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`void`\>

###### Overrides

[`SchoolProfileRepository`](../../application/ports/school-profile.repository.md#abstract-schoolprofilerepository).[`lockTeacher`](../../application/ports/school-profile.repository.md#lockteacher)
