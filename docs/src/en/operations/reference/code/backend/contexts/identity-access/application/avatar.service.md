---
description: "contexts/identity-access/application/avatar.service in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/application/avatar.service

## Classes

### AvatarService

The profile picture (T47, decision Q8c, M27): an image of at most 1 MB,
recognized by its content, not by the name or the declared type.

#### Constructors

##### Constructor

```ts
new AvatarService(avatars, files): AvatarService;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `avatars` | [`AvatarRepository`](ports/avatar.repository.md#abstract-avatarrepository) |
| `files` | [`FileInspector`](../../../shared/application/file-inspector.md#abstract-fileinspector) |

###### Returns

[`AvatarService`](#avatarservice)

#### Methods

##### find()

```ts
find(userId): Promise<{
  data: Uint8Array;
  mime_type: string;
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<\{
  `data`: `Uint8Array`;
  `mime_type`: `string`;
\}\>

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

##### save()

```ts
save(userId, content): Promise<{
  profile_picture: string | null;
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `content` | `Buffer` |

###### Returns

`Promise`\<\{
  `profile_picture`: `string` \| `null`;
\}\>

##### urlOf()

```ts
urlOf(userId): Promise<string | null>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`string` \| `null`\>
