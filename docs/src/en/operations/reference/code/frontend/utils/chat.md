---
description: "utils/chat in EffSync's frontend code: its exports and their doc comments."
---

# utils/chat

## Functions

### attachmentId()

```ts
function attachmentId(filePath): number | null;
```

The document a message carries ("document:\<id\>", decision K12), or null.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `filePath` | `any` |

#### Returns

`number` \| `null`

***

### dayLabel()

```ts
function dayLabel(
   date, 
   now, 
   language, 
   t
): any;
```

The separator between days: "Heute", "Gestern", else "Montag, 16. November".

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `date` | `any` |
| `now` | `any` |
| `language` | `any` |
| `t` | `any` |

#### Returns

`any`

***

### fullName()

```ts
function fullName(user): any;
```

A user's full name, else the username, else an empty string.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `user` | `any` |

#### Returns

`any`

***

### lastMessageOf()

```ts
function lastMessageOf(room, messagesByRoom): any;
```

The newest message: from the ones loaded for the room, else from the room list (K10).

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `room` | `any` |
| `messagesByRoom` | `any` |

#### Returns

`any`

***

### messageTime()

```ts
function messageTime(
   date, 
   now, 
   language, 
   t
): any;
```

The time in the room list: 09:12 today, "gestern", the weekday within a week, else the date.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `date` | `any` |
| `now` | `any` |
| `language` | `any` |
| `t` | `any` |

#### Returns

`any`

***

### otherMember()

```ts
function otherMember(room, userId): any;
```

The other person of a direct chat, or null.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `room` | `any` |
| `userId` | `any` |

#### Returns

`any`

***

### roomKind()

```ts
function roomKind(room): "task" | "class" | "direct" | "group";
```

The room's kind from its data (GOALS.md M21), not from its member count.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `room` | `any` |

#### Returns

`"task"` \| `"class"` \| `"direct"` \| `"group"`

***

### roomName()

```ts
function roomName(
   room, 
   userId, 
   t
): any;
```

A room's name; a direct chat is named after the other person.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `room` | `any` |
| `userId` | `any` |
| `t` | `any` |

#### Returns

`any`

***

### sortRooms()

```ts
function sortRooms(rooms, messagesByRoom): any[];
```

Rooms by their newest message, the ones without one after them by creation.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `rooms` | `any` |
| `messagesByRoom` | `any` |

#### Returns

`any`[]

***

### timeline()

```ts
function timeline(
   messages, 
   userId, 
   now, 
   language, 
   t
): (
  | {
  first?: undefined;
  key: string;
  label: any;
  last?: undefined;
  message?: undefined;
  own?: undefined;
  type: string;
}
  | {
  first: boolean;
  key: string;
  label?: undefined;
  last: boolean;
  message: any;
  own: boolean;
  type: string;
})[];
```

The conversation as day separators and messages; `first` marks the start
of a run by one author (within five minutes), which shows the name, `last`
its end, where an own message shows the time.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `messages` | `any` |
| `userId` | `any` |
| `now` | `any` |
| `language` | `any` |
| `t` | `any` |

#### Returns

(
  \| \{
  `first?`: `undefined`;
  `key`: `string`;
  `label`: `any`;
  `last?`: `undefined`;
  `message?`: `undefined`;
  `own?`: `undefined`;
  `type`: `string`;
\}
  \| \{
  `first`: `boolean`;
  `key`: `string`;
  `label?`: `undefined`;
  `last`: `boolean`;
  `message`: `any`;
  `own`: `boolean`;
  `type`: `string`;
\})[]
