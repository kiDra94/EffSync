---
description: "contexts/school-organization/application/class-chat.service in EffSync's backend code: its exports and their doc comments."
---

# contexts/school-organization/application/class-chat.service

## Classes

### ClassChatService

The class side of a class chat (T29, M21): its members are the class's
students, teachers and head teacher from M36 (decision D2).

#### Constructors

##### Constructor

```ts
new ClassChatService(classes): ClassChatService;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `classes` | [`ClassRepository`](ports/class.repository.md#abstract-classrepository) |

###### Returns

[`ClassChatService`](#classchatservice)

#### Methods

##### forChat()

```ts
forChat(classId): Promise<ClassChatInfo | null>;
```

null if the class doesn't exist.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `classId` | `number` |

###### Returns

`Promise`\<`ClassChatInfo` \| `null`\>
