---
description: "shared/application/profile-picture in EffSync's backend code: its exports and their doc comments."
---

# shared/application/profile-picture

## Variables

### AVATAR\_VERSION

```ts
const AVATAR_VERSION: object;
```

The avatar's change time, the one select every user query adds for
profile_picture (review M27: one copy for the port types and the queries).

#### Type Declaration

| Name | Type | Default value |
| ------ | ------ | ------ |
| <a id="property-select"></a> `select` | `object` | - |
| `select.updated_at` | `true` | `true` |

## Functions

### profilePictureUrl()

```ts
function profilePictureUrl(userId, avatar): string | null;
```

Where a user's profile picture is served (T47, decision Q8c, M27), relative
to the API's base URL like every route the frontend calls; null without
one. The change time as version lets the browser cache the image until it
is replaced.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `avatar` | \| \{ `updated_at`: `Date`; \} \| `null` \| `undefined` |

#### Returns

`string` \| `null`

***

### withProfilePicture()

```ts
function withProfilePicture<T>(__namedParameters): Omit<T, "user_avatars"> & object;
```

A user row with its `user_avatars` relation as `profile_picture`.

#### Type Parameters

| Type Parameter |
| ------ |
| <a id="type-parameter-t"></a> `T` *extends* `object` |

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `__namedParameters` | `T` |

#### Returns

`Omit`\<`T`, `"user_avatars"`\> & `object`
