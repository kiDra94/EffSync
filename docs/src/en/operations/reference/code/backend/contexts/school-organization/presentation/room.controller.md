---
description: "contexts/school-organization/presentation/room.controller in EffSync's backend code: its exports and their doc comments."
---

# contexts/school-organization/presentation/room.controller

## Classes

### RoomsController

The routes of /api/rooms.

#### Constructors

##### Constructor

```ts
new RoomsController(roomsService): RoomsController;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `roomsService` | [`RoomsService`](../application/room.service.md#roomsservice) |

###### Returns

[`RoomsController`](#roomscontroller)

#### Methods

##### create()

```ts
create(createRoomDto): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `createRoomDto` | [`CreateRoomDto`](dto/create-room.dto.md#createroomdto) |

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
update(id, updateRoomDto): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `updateRoomDto` | [`UpdateRoomDto`](dto/update-room.dto.md#updateroomdto) |

###### Returns

`Promise`\<\{
\}\>
