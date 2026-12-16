---
description: "contexts/communication/domain/direct-chat in EffSync's backend code: its exports and their doc comments."
---

# contexts/communication/domain/direct-chat

## Functions

### directChatHash()

```ts
function directChatHash(userA, userB): string;
```

The hash of the one direct chat of two users (T113, 07_…:267-269): the
same for both orders of the IDs, and UNIQUE in chat_rooms.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `userA` | `number` |
| `userB` | `number` |

#### Returns

`string`

***

### isDirectChat()

```ts
function isDirectChat(room): boolean;
```

#160 (P3): a direct chat is the room with a pair's hash.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `room` | \{ `direct_chat_hash`: `string` \| `null`; \} |
| `room.direct_chat_hash` | `string` \| `null` |

#### Returns

`boolean`
