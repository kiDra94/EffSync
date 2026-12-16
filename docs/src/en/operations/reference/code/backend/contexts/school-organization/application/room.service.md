---
description: "contexts/school-organization/application/room.service in EffSync's backend code: its exports and their doc comments."
---

# contexts/school-organization/application/room.service

## Classes

### RoomsService

Rooms (T26, M36): managed with manage_classes, read by everyone.

#### Constructors

##### Constructor

```ts
new RoomsService(rooms): RoomsService;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `rooms` | [`RoomRepository`](ports/school-catalog.repository.md#abstract-roomrepository) |

###### Returns

[`RoomsService`](#roomsservice)

#### Methods

##### create()

```ts
create(input): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `input` | [`RoomInput`](school-inputs.md#roominput) & `object` |

###### Returns

`Promise`\<\{
\}\>

##### findAll()

```ts
findAll(): Promise<object[]>;
```

###### Returns

`Promise`\<`object`[]\>

##### findOne()

```ts
findOne(id): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |

###### Returns

`Promise`\<\{
\}\>

##### remove()

```ts
remove(id): Promise<{
  message: string;
  room_id: number;
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |

###### Returns

`Promise`\<\{
  `message`: `string`;
  `room_id`: `number`;
\}\>

##### update()

```ts
update(id, input): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `input` | [`RoomInput`](school-inputs.md#roominput) |

###### Returns

`Promise`\<\{
\}\>
