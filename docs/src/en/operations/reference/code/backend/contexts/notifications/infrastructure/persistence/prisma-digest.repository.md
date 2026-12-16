---
description: "contexts/notifications/infrastructure/persistence/prisma-digest.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/notifications/infrastructure/persistence/prisma-digest.repository

## Classes

### PrismaDigestRepository

The digest's reads and writes on Prisma (#161).

#### Extends

- [`DigestRepository`](../../application/ports/digest.repository.md#abstract-digestrepository)

#### Constructors

##### Constructor

```ts
new PrismaDigestRepository(unitOfWork): PrismaDigestRepository;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `unitOfWork` | [`PrismaUnitOfWork`](../../../../shared/infrastructure/prisma/prisma-unit-of-work.md#prismaunitofwork) |

###### Returns

[`PrismaDigestRepository`](#prismadigestrepository)

###### Overrides

[`DigestRepository`](../../application/ports/digest.repository.md#abstract-digestrepository).[`constructor`](../../application/ports/digest.repository.md#constructor)

#### Methods

##### findSubscribers()

```ts
findSubscribers(): Promise<object[]>;
```

The users who want the digest, with their address, frequency and last
digest.

###### Returns

`Promise`\<`object`[]\>

###### Overrides

[`DigestRepository`](../../application/ports/digest.repository.md#abstract-digestrepository).[`findSubscribers`](../../application/ports/digest.repository.md#findsubscribers)

##### findUnreadBetween()

```ts
findUnreadBetween(
   userId, 
   from, 
   to
): PrismaPromise<object[]>;
```

The user's unread notifications with from \<= created_at \< to, oldest first.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `from` | `Date` |
| `to` | `Date` |

###### Returns

`PrismaPromise`\<`object`[]\>

###### Overrides

[`DigestRepository`](../../application/ports/digest.repository.md#abstract-digestrepository).[`findUnreadBetween`](../../application/ports/digest.repository.md#findunreadbetween)

##### markDigested()

```ts
markDigested(userId, at): Promise<void>;
```

Remembers when the user got their last digest.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `at` | `Date` |

###### Returns

`Promise`\<`void`\>

###### Overrides

[`DigestRepository`](../../application/ports/digest.repository.md#abstract-digestrepository).[`markDigested`](../../application/ports/digest.repository.md#markdigested)

##### now()

```ts
now(): Promise<Date>;
```

The database's current time. The windows are compared with created_at,
which the database sets, so they use its clock too (like #160's R1).

###### Returns

`Promise`\<`Date`\>

###### Overrides

[`DigestRepository`](../../application/ports/digest.repository.md#abstract-digestrepository).[`now`](../../application/ports/digest.repository.md#now)
