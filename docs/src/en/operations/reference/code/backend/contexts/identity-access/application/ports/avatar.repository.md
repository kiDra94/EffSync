---
description: "contexts/identity-access/application/ports/avatar.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/application/ports/avatar.repository

## Classes

### `abstract` AvatarRepository

The users' profile pictures (table user_avatars, decision Q8c; Prisma in infrastructure).

#### Extended by

- [`PrismaAvatarRepository`](../../infrastructure/persistence/prisma-avatar.repository.md#prismaavatarrepository)

#### Constructors

##### Constructor

```ts
new AvatarRepository(): AvatarRepository;
```

###### Returns

[`AvatarRepository`](#abstract-avatarrepository)

#### Methods

##### find()

```ts
abstract find(userId): Promise<
  | {
  data: Uint8Array;
  mime_type: string;
}
| null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<
  \| \{
  `data`: `Uint8Array`;
  `mime_type`: `string`;
\}
  \| `null`\>

##### findVersion()

```ts
abstract findVersion(userId): Promise<Date | null>;
```

The change time, without loading the image; null without one.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`Date` \| `null`\>

##### remove()

```ts
abstract remove(userId): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`void`\>

##### save()

```ts
abstract save(
   userId, 
   mimeType, 
   data
): Promise<Date>;
```

Stores or replaces the picture and returns its change time.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `mimeType` | `string` |
| `data` | `Buffer` |

###### Returns

`Promise`\<`Date`\>
