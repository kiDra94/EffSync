---
description: "contexts/school-organization/presentation/dto/create-room.dto in EffSync's backend code: its exports and their doc comments."
---

# contexts/school-organization/presentation/dto/create-room.dto

## Classes

### CreateRoomDto

Body of POST /api/rooms.

#### Constructors

##### Constructor

```ts
new CreateRoomDto(): CreateRoomDto;
```

###### Returns

[`CreateRoomDto`](#createroomdto)

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-building"></a> `building?` | `string` | The building the room is in. |
| <a id="property-capacity"></a> `capacity?` | `number` | How many people fit. |
| <a id="property-name"></a> `name` | `string` | The room's name. |
| <a id="property-type"></a> `type?` | `string` | The kind of room, such as a lab. |
