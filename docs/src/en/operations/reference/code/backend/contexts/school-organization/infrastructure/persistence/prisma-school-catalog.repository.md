---
description: "contexts/school-organization/infrastructure/persistence/prisma-school-catalog.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/school-organization/infrastructure/persistence/prisma-school-catalog.repository

## Classes

### PrismaDepartmentRepository

Departments on Prisma (M36), with the number of their classes.

#### Extends

- [`DepartmentRepository`](../../application/ports/school-catalog.repository.md#abstract-departmentrepository)

#### Constructors

##### Constructor

```ts
new PrismaDepartmentRepository(unitOfWork): PrismaDepartmentRepository;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `unitOfWork` | [`PrismaUnitOfWork`](../../../../shared/infrastructure/prisma/prisma-unit-of-work.md#prismaunitofwork) |

###### Returns

[`PrismaDepartmentRepository`](#prismadepartmentrepository)

###### Overrides

[`DepartmentRepository`](../../application/ports/school-catalog.repository.md#abstract-departmentrepository).[`constructor`](../../application/ports/school-catalog.repository.md#constructor)

#### Methods

##### create()

```ts
create(data): Prisma__departmentsClient<{
}, never, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `data` | [`DepartmentInput`](../../application/school-inputs.md#departmentinput) & `object` |

###### Returns

`Prisma__departmentsClient`\<\{
\}, `never`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`DepartmentRepository`](../../application/ports/school-catalog.repository.md#abstract-departmentrepository).[`create`](../../application/ports/school-catalog.repository.md#create)

##### delete()

```ts
delete(departmentId): Promise<boolean>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `departmentId` | `number` |

###### Returns

`Promise`\<`boolean`\>

###### Overrides

[`DepartmentRepository`](../../application/ports/school-catalog.repository.md#abstract-departmentrepository).[`delete`](../../application/ports/school-catalog.repository.md#delete)

##### findAll()

```ts
findAll(): Promise<object[]>;
```

###### Returns

`Promise`\<`object`[]\>

###### Overrides

[`DepartmentRepository`](../../application/ports/school-catalog.repository.md#abstract-departmentrepository).[`findAll`](../../application/ports/school-catalog.repository.md#findall)

##### findById()

```ts
findById(departmentId): Prisma__departmentsClient<
  | {
}
| null, null, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `departmentId` | `number` |

###### Returns

`Prisma__departmentsClient`\<
  \| \{
\}
  \| `null`, `null`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`DepartmentRepository`](../../application/ports/school-catalog.repository.md#abstract-departmentrepository).[`findById`](../../application/ports/school-catalog.repository.md#findbyid)

##### update()

```ts
update(departmentId, data): Prisma__departmentsClient<{
}, never, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `departmentId` | `number` |
| `data` | [`DepartmentInput`](../../application/school-inputs.md#departmentinput) |

###### Returns

`Prisma__departmentsClient`\<\{
\}, `never`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`DepartmentRepository`](../../application/ports/school-catalog.repository.md#abstract-departmentrepository).[`update`](../../application/ports/school-catalog.repository.md#update)

***

### PrismaRoomRepository

Rooms on Prisma (M36).

#### Extends

- [`RoomRepository`](../../application/ports/school-catalog.repository.md#abstract-roomrepository)

#### Constructors

##### Constructor

```ts
new PrismaRoomRepository(unitOfWork): PrismaRoomRepository;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `unitOfWork` | [`PrismaUnitOfWork`](../../../../shared/infrastructure/prisma/prisma-unit-of-work.md#prismaunitofwork) |

###### Returns

[`PrismaRoomRepository`](#prismaroomrepository)

###### Overrides

[`RoomRepository`](../../application/ports/school-catalog.repository.md#abstract-roomrepository).[`constructor`](../../application/ports/school-catalog.repository.md#constructor-1)

#### Methods

##### create()

```ts
create(data): Prisma__roomsClient<{
}, never, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `data` | [`RoomInput`](../../application/school-inputs.md#roominput) & `object` |

###### Returns

`Prisma__roomsClient`\<\{
\}, `never`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`RoomRepository`](../../application/ports/school-catalog.repository.md#abstract-roomrepository).[`create`](../../application/ports/school-catalog.repository.md#create-1)

##### delete()

```ts
delete(roomId): Promise<boolean>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roomId` | `number` |

###### Returns

`Promise`\<`boolean`\>

###### Overrides

[`RoomRepository`](../../application/ports/school-catalog.repository.md#abstract-roomrepository).[`delete`](../../application/ports/school-catalog.repository.md#delete-1)

##### findAll()

```ts
findAll(): PrismaPromise<object[]>;
```

###### Returns

`PrismaPromise`\<`object`[]\>

###### Overrides

[`RoomRepository`](../../application/ports/school-catalog.repository.md#abstract-roomrepository).[`findAll`](../../application/ports/school-catalog.repository.md#findall-1)

##### findById()

```ts
findById(roomId): Prisma__roomsClient<
  | {
}
| null, null, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roomId` | `number` |

###### Returns

`Prisma__roomsClient`\<
  \| \{
\}
  \| `null`, `null`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`RoomRepository`](../../application/ports/school-catalog.repository.md#abstract-roomrepository).[`findById`](../../application/ports/school-catalog.repository.md#findbyid-1)

##### update()

```ts
update(roomId, data): Prisma__roomsClient<{
}, never, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roomId` | `number` |
| `data` | [`RoomInput`](../../application/school-inputs.md#roominput) |

###### Returns

`Prisma__roomsClient`\<\{
\}, `never`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`RoomRepository`](../../application/ports/school-catalog.repository.md#abstract-roomrepository).[`update`](../../application/ports/school-catalog.repository.md#update-1)

***

### PrismaSubjectRepository

Subjects on Prisma (M36).

#### Extends

- [`SubjectRepository`](../../application/ports/school-catalog.repository.md#abstract-subjectrepository)

#### Constructors

##### Constructor

```ts
new PrismaSubjectRepository(unitOfWork): PrismaSubjectRepository;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `unitOfWork` | [`PrismaUnitOfWork`](../../../../shared/infrastructure/prisma/prisma-unit-of-work.md#prismaunitofwork) |

###### Returns

[`PrismaSubjectRepository`](#prismasubjectrepository)

###### Overrides

[`SubjectRepository`](../../application/ports/school-catalog.repository.md#abstract-subjectrepository).[`constructor`](../../application/ports/school-catalog.repository.md#constructor-2)

#### Methods

##### create()

```ts
create(data): Prisma__subjectsClient<{
}, never, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `data` | [`SubjectInput`](../../application/school-inputs.md#subjectinput) & `object` |

###### Returns

`Prisma__subjectsClient`\<\{
\}, `never`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`SubjectRepository`](../../application/ports/school-catalog.repository.md#abstract-subjectrepository).[`create`](../../application/ports/school-catalog.repository.md#create-2)

##### delete()

```ts
delete(subjectId): Promise<boolean>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `subjectId` | `number` |

###### Returns

`Promise`\<`boolean`\>

###### Overrides

[`SubjectRepository`](../../application/ports/school-catalog.repository.md#abstract-subjectrepository).[`delete`](../../application/ports/school-catalog.repository.md#delete-2)

##### findAll()

```ts
findAll(): PrismaPromise<object[]>;
```

###### Returns

`PrismaPromise`\<`object`[]\>

###### Overrides

[`SubjectRepository`](../../application/ports/school-catalog.repository.md#abstract-subjectrepository).[`findAll`](../../application/ports/school-catalog.repository.md#findall-2)

##### findById()

```ts
findById(subjectId): Prisma__subjectsClient<
  | {
}
| null, null, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `subjectId` | `number` |

###### Returns

`Prisma__subjectsClient`\<
  \| \{
\}
  \| `null`, `null`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`SubjectRepository`](../../application/ports/school-catalog.repository.md#abstract-subjectrepository).[`findById`](../../application/ports/school-catalog.repository.md#findbyid-2)

##### update()

```ts
update(subjectId, data): Prisma__subjectsClient<{
}, never, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `subjectId` | `number` |
| `data` | [`SubjectInput`](../../application/school-inputs.md#subjectinput) |

###### Returns

`Prisma__subjectsClient`\<\{
\}, `never`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`SubjectRepository`](../../application/ports/school-catalog.repository.md#abstract-subjectrepository).[`update`](../../application/ports/school-catalog.repository.md#update-2)
