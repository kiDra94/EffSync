---
description: "contexts/identity-access/infrastructure/persistence/prisma-avatar.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/infrastructure/persistence/prisma-avatar.repository

## Classes

### PrismaAvatarRepository

The profile pictures on Prisma (table user_avatars, decision Q8c, M27).

#### Extends

- [`AvatarRepository`](../../application/ports/avatar.repository.md#abstract-avatarrepository)

#### Constructors

##### Constructor

```ts
new PrismaAvatarRepository(unitOfWork): PrismaAvatarRepository;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `unitOfWork` | [`PrismaUnitOfWork`](../../../../shared/infrastructure/prisma/prisma-unit-of-work.md#prismaunitofwork) |

###### Returns

[`PrismaAvatarRepository`](#prismaavatarrepository)

###### Overrides

[`AvatarRepository`](../../application/ports/avatar.repository.md#abstract-avatarrepository).[`constructor`](../../application/ports/avatar.repository.md#constructor)

#### Methods

##### find()

```ts
find(userId): Prisma__user_avatarsClient<
  | {
  data: Uint8Array<ArrayBuffer>;
  mime_type: string;
}
| null, null, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Prisma__user_avatarsClient`\<
  \| \{
  `data`: `Uint8Array`\<`ArrayBuffer`\>;
  `mime_type`: `string`;
\}
  \| `null`, `null`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`AvatarRepository`](../../application/ports/avatar.repository.md#abstract-avatarrepository).[`find`](../../application/ports/avatar.repository.md#find)

##### findVersion()

```ts
findVersion(userId): Promise<Date | null>;
```

The change time, without loading the image; null without one.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`Date` \| `null`\>

###### Overrides

[`AvatarRepository`](../../application/ports/avatar.repository.md#abstract-avatarrepository).[`findVersion`](../../application/ports/avatar.repository.md#findversion)

##### remove()

```ts
remove(userId): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`void`\>

###### Overrides

[`AvatarRepository`](../../application/ports/avatar.repository.md#abstract-avatarrepository).[`remove`](../../application/ports/avatar.repository.md#remove)

##### save()

```ts
save(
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

###### Overrides

[`AvatarRepository`](../../application/ports/avatar.repository.md#abstract-avatarrepository).[`save`](../../application/ports/avatar.repository.md#save)
