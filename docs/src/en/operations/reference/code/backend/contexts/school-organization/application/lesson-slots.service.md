---
description: "contexts/school-organization/application/lesson-slots.service in EffSync's backend code: its exports and their doc comments."
---

# contexts/school-organization/application/lesson-slots.service

## Classes

### LessonSlotService

The lessons of a timetable; a lesson may not overlap another one in the same
class, room or with the same teacher.

#### Constructors

##### Constructor

```ts
new LessonSlotService(slots, unitOfWork): LessonSlotService;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `slots` | [`LessonSlotRepository`](ports/lesson-slot.repository.md#abstract-lessonslotrepository) |
| `unitOfWork` | [`UnitOfWork`](../../../shared/application/unit-of-work.md#abstract-unitofwork) |

###### Returns

[`LessonSlotService`](#lessonslotservice)

#### Methods

##### create()

```ts
create(slot): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `slot` | [`NewLessonSlot`](school-inputs.md#newlessonslot) |

###### Returns

`Promise`\<\{
\}\>

##### findAll()

```ts
findAll(): Promise<object[]>;
```

###### Returns

`Promise`\<`object`[]\>

##### findMine()

```ts
findMine(userId): Promise<MyLessonSlot[]>;
```

#147 FE7 (decision K2): the signed-in user's own lessons.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<[`MyLessonSlot`](ports/school-records.md#mylessonslot)[]\>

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
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |

###### Returns

`Promise`\<\{
\}\>

##### update()

```ts
update(id, slot): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `slot` | [`LessonSlotInput`](school-inputs.md#lessonslotinput) |

###### Returns

`Promise`\<\{
\}\>
