---
description: "contexts/identity-access/presentation/avatar.controller in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/presentation/avatar.controller

## Classes

### AvatarController

The profile picture (T47, decision Q8c, M27); user responses name its URL
as `profile_picture`. Reading needs a token too (review M27: no photos of
pupils for anyone who counts up the ids), so the frontend loads it with
the token instead of an \<img\> URL.

#### Constructors

##### Constructor

```ts
new AvatarController(avatars): AvatarController;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `avatars` | [`AvatarService`](../application/avatar.service.md#avatarservice) |

###### Returns

[`AvatarController`](#avatarcontroller)

#### Methods

##### find()

```ts
find(id): Promise<StreamableFile>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `number` |

###### Returns

`Promise`\<`StreamableFile`\>

##### remove()

```ts
remove(req): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `req` | [`AuthenticatedRequest`](security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<`void`\>

##### upload()

```ts
upload(file, req): Promise<{
  profile_picture: string | null;
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `file` | `File` |
| `req` | [`AuthenticatedRequest`](security/authenticated-request.md#authenticatedrequest) |

###### Returns

`Promise`\<\{
  `profile_picture`: `string` \| `null`;
\}\>
