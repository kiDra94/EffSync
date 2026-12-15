---
description: "contexts/notifications/application/ports/digest.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/notifications/application/ports/digest.repository

## Classes

### `abstract` DigestRepository

What the digest job reads and writes (port, #161).

#### Extended by

- [`PrismaDigestRepository`](../../infrastructure/persistence/prisma-digest.repository.md#prismadigestrepository)

#### Constructors

##### Constructor

```ts
new DigestRepository(): DigestRepository;
```

###### Returns

[`DigestRepository`](#abstract-digestrepository)

#### Methods

##### findSubscribers()

```ts
abstract findSubscribers(): Promise<DigestSubscriber[]>;
```

The users who want the digest, with their address, frequency and last
digest.

###### Returns

`Promise`\<[`DigestSubscriber`](#digestsubscriber)[]\>

##### findUnreadBetween()

```ts
abstract findUnreadBetween(
   userId, 
   from, 
   to
): Promise<DigestNotification[]>;
```

The user's unread notifications with from \<= created_at \< to, oldest first.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `from` | `Date` |
| `to` | `Date` |

###### Returns

`Promise`\<[`DigestNotification`](../../domain/digest.md#digestnotification)[]\>

##### markDigested()

```ts
abstract markDigested(userId, at): Promise<void>;
```

Remembers when the user got their last digest.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `at` | `Date` |

###### Returns

`Promise`\<`void`\>

##### now()

```ts
abstract now(): Promise<Date>;
```

The database's current time. The windows are compared with created_at,
which the database sets, so they use its clock too (like #160's R1).

###### Returns

`Promise`\<`Date`\>

## Interfaces

### DigestSubscriber

A user with the digest on (#161).

#### Properties

| Property | Type |
| ------ | ------ |
| <a id="property-digest-frequency"></a> `digest_frequency` | `string` \| `null` |
| <a id="property-email"></a> `email` | `string` \| `null` |
| <a id="property-last-digest-at"></a> `last_digest_at` | `Date` \| `null` |
| <a id="property-user-id"></a> `user_id` | `number` |
