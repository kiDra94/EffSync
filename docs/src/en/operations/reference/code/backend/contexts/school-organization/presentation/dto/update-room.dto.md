---
description: "contexts/school-organization/presentation/dto/update-room.dto in EffSync's backend code: its exports and their doc comments."
---

# contexts/school-organization/presentation/dto/update-room.dto

## Classes

### UpdateRoomDto

Body of PATCH /api/rooms/\{id\}: the fields to change.

#### Extends

- `Partial`\<[`CreateRoomDto`](create-room.dto.md#createroomdto)\>

#### Constructors

##### Constructor

```ts
new UpdateRoomDto(): UpdateRoomDto;
```

###### Returns

[`UpdateRoomDto`](#updateroomdto)

###### Inherited from

`PartialType(CreateRoomDto).constructor`

##### Constructor

```ts
new UpdateRoomDto(...args): UpdateRoomDto;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| ...`args` | `any`[] |

###### Returns

[`UpdateRoomDto`](#updateroomdto)

###### Inherited from

`PartialType(CreateRoomDto).constructor`

#### Properties

| Property | Type | Description | Overrides | Inherited from |
| ------ | ------ | ------ | ------ | ------ |
| <a id="property-building"></a> `building?` | `string` | The building the room is in. | - | [`CreateRoomDto`](create-room.dto.md#createroomdto).[`building`](create-room.dto.md#property-building) |
| <a id="property-capacity"></a> `capacity?` | `number` | How many people fit. | - | [`CreateRoomDto`](create-room.dto.md#createroomdto).[`capacity`](create-room.dto.md#property-capacity) |
| <a id="property-name"></a> `name?` | `string` | The new name; left out, it stays; never empty. | [`CreateRoomDto`](create-room.dto.md#createroomdto).[`name`](create-room.dto.md#property-name) | - |
| <a id="property-type"></a> `type?` | `string` | The kind of room, such as a lab. | - | [`CreateRoomDto`](create-room.dto.md#createroomdto).[`type`](create-room.dto.md#property-type) |
