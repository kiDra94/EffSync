---
description: "contexts/notifications/application/ports/email.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/notifications/application/ports/email.repository

## Classes

### `abstract` EmailLogRepository

The log of sent and failed e-mails (port).

#### Extended by

- [`PrismaEmailLogRepository`](../../infrastructure/persistence/prisma-email.repository.md#prismaemaillogrepository)

#### Constructors

##### Constructor

```ts
new EmailLogRepository(): EmailLogRepository;
```

###### Returns

[`EmailLogRepository`](#abstract-emaillogrepository)

#### Methods

##### log()

```ts
abstract log(entry): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `entry` | [`EmailLogEntry`](notification-records.md#emaillogentry) |

###### Returns

`Promise`\<`void`\>

##### sentSince()

```ts
abstract sentSince(
   userId, 
   emailType, 
   since
): Promise<boolean>;
```

Whether a mail of this type was sent to the user since the time.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `emailType` | `string` |
| `since` | `Date` |

###### Returns

`Promise`\<`boolean`\>

***

### `abstract` EmailPreferenceRepository

A user's e-mail preferences (port).

#### Extended by

- [`PrismaEmailPreferenceRepository`](../../infrastructure/persistence/prisma-email.repository.md#prismaemailpreferencerepository)

#### Constructors

##### Constructor

```ts
new EmailPreferenceRepository(): EmailPreferenceRepository;
```

###### Returns

[`EmailPreferenceRepository`](#abstract-emailpreferencerepository)

#### Methods

##### find()

```ts
abstract find(userId): Promise<
  | {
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
\}
  \| `null`\>

##### upsert()

```ts
abstract upsert(userId, changes): Promise<{
}>;
```

The user's preferences with the changes, created with the schema's
defaults if missing; one upsert, so two first requests don't collide.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `changes` | [`EmailPreferenceChanges`](notification-records.md#emailpreferencechanges) |

###### Returns

`Promise`\<\{
\}\>
