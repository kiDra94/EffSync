---
description: "contexts/school-organization/application/ports/school-catalog.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/school-organization/application/ports/school-catalog.repository

## Classes

### `abstract` DepartmentRepository

The plain school catalogs (port; Prisma in infrastructure). A delete
answers false while other rows still refer to the entry.

#### Extended by

- [`PrismaDepartmentRepository`](../../infrastructure/persistence/prisma-school-catalog.repository.md#prismadepartmentrepository)

#### Constructors

##### Constructor

```ts
new DepartmentRepository(): DepartmentRepository;
```

###### Returns

[`DepartmentRepository`](#abstract-departmentrepository)

#### Methods

##### create()

```ts
abstract create(data): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `data` | [`DepartmentInput`](../school-inputs.md#departmentinput) & `object` |

###### Returns

`Promise`\<\{
\}\>

##### delete()

```ts
abstract delete(departmentId): Promise<boolean>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `departmentId` | `number` |

###### Returns

`Promise`\<`boolean`\>

##### findAll()

```ts
abstract findAll(): Promise<DepartmentWithCount[]>;
```

###### Returns

`Promise`\<[`DepartmentWithCount`](school-records.md#departmentwithcount)[]\>

##### findById()

```ts
abstract findById(departmentId): Promise<
  | {
}
| null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `departmentId` | `number` |

###### Returns

`Promise`\<
  \| \{
\}
  \| `null`\>

##### update()

```ts
abstract update(departmentId, data): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `departmentId` | `number` |
| `data` | [`DepartmentInput`](../school-inputs.md#departmentinput) |

###### Returns

`Promise`\<\{
\}\>

***

### `abstract` RoomRepository

The rooms (port); a delete answers false while lessons still use the room.

#### Extended by

- [`PrismaRoomRepository`](../../infrastructure/persistence/prisma-school-catalog.repository.md#prismaroomrepository)

#### Constructors

##### Constructor

```ts
new RoomRepository(): RoomRepository;
```

###### Returns

[`RoomRepository`](#abstract-roomrepository)

#### Methods

##### create()

```ts
abstract create(data): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `data` | [`RoomInput`](../school-inputs.md#roominput) & `object` |

###### Returns

`Promise`\<\{
\}\>

##### delete()

```ts
abstract delete(roomId): Promise<boolean>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roomId` | `number` |

###### Returns

`Promise`\<`boolean`\>

##### findAll()

```ts
abstract findAll(): Promise<object[]>;
```

###### Returns

`Promise`\<`object`[]\>

##### findById()

```ts
abstract findById(roomId): Promise<
  | {
}
| null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roomId` | `number` |

###### Returns

`Promise`\<
  \| \{
\}
  \| `null`\>

##### update()

```ts
abstract update(roomId, data): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roomId` | `number` |
| `data` | [`RoomInput`](../school-inputs.md#roominput) |

###### Returns

`Promise`\<\{
\}\>

***

### `abstract` SubjectRepository

The subjects (port); a delete answers false while lessons still use the
subject.

#### Extended by

- [`PrismaSubjectRepository`](../../infrastructure/persistence/prisma-school-catalog.repository.md#prismasubjectrepository)

#### Constructors

##### Constructor

```ts
new SubjectRepository(): SubjectRepository;
```

###### Returns

[`SubjectRepository`](#abstract-subjectrepository)

#### Methods

##### create()

```ts
abstract create(data): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `data` | [`SubjectInput`](../school-inputs.md#subjectinput) & `object` |

###### Returns

`Promise`\<\{
\}\>

##### delete()

```ts
abstract delete(subjectId): Promise<boolean>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `subjectId` | `number` |

###### Returns

`Promise`\<`boolean`\>

##### findAll()

```ts
abstract findAll(): Promise<object[]>;
```

###### Returns

`Promise`\<`object`[]\>

##### findById()

```ts
abstract findById(subjectId): Promise<
  | {
}
| null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `subjectId` | `number` |

###### Returns

`Promise`\<
  \| \{
\}
  \| `null`\>

##### update()

```ts
abstract update(subjectId, data): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `subjectId` | `number` |
| `data` | [`SubjectInput`](../school-inputs.md#subjectinput) |

###### Returns

`Promise`\<\{
\}\>
