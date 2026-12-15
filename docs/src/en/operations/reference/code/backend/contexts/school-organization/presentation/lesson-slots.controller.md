---
description: "contexts/school-organization/presentation/lesson-slots.controller in EffSync's backend code: its exports and their doc comments."
---

# contexts/school-organization/presentation/lesson-slots.controller

## Classes

### LessonSlotController

The routes of /api/lesson-slots: a timetable's lessons, and the user's own.

#### Constructors

##### Constructor

```ts
new LessonSlotController(lessonSlotService): LessonSlotController;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `lessonSlotService` | [`LessonSlotService`](../application/lesson-slots.service.md#lessonslotservice) |

###### Returns

[`LessonSlotController`](#lessonslotcontroller)

#### Methods

##### create()

```ts
create(createLessonSlotDto): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `createLessonSlotDto` | [`CreateLessonSlotDto`](dto/create-lesson-slots.dto.md#createlessonslotdto) |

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
findMine(req): Promise<MyLessonSlot[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `req` | [`AuthenticatedRequest`](../../identity-access/presentation/security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<[`MyLessonSlot`](../application/ports/school-records.md#mylessonslot)[]\>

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
update(id, updateLessonSlotDto): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |
| `updateLessonSlotDto` | [`UpdateLessonSlotDto`](dto/update-lesson-slots.dto.md#updatelessonslotdto) |

###### Returns

`Promise`\<\{
\}\>
