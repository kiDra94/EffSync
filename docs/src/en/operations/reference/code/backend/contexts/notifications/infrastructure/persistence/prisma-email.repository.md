---
description: "contexts/notifications/infrastructure/persistence/prisma-email.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/notifications/infrastructure/persistence/prisma-email.repository

## Classes

### PrismaEmailLogRepository

email_logs on Prisma (M23, from EmailService).

#### Extends

- [`EmailLogRepository`](../../application/ports/email.repository.md#abstract-emaillogrepository)

#### Constructors

##### Constructor

```ts
new PrismaEmailLogRepository(unitOfWork): PrismaEmailLogRepository;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `unitOfWork` | [`PrismaUnitOfWork`](../../../../shared/infrastructure/prisma/prisma-unit-of-work.md#prismaunitofwork) |

###### Returns

[`PrismaEmailLogRepository`](#prismaemaillogrepository)

###### Overrides

[`EmailLogRepository`](../../application/ports/email.repository.md#abstract-emaillogrepository).[`constructor`](../../application/ports/email.repository.md#constructor)

#### Methods

##### log()

```ts
log(entry): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `entry` | [`EmailLogEntry`](../../application/ports/notification-records.md#emaillogentry) |

###### Returns

`Promise`\<`void`\>

###### Overrides

[`EmailLogRepository`](../../application/ports/email.repository.md#abstract-emaillogrepository).[`log`](../../application/ports/email.repository.md#log)

##### sentSince()

```ts
sentSince(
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

###### Overrides

[`EmailLogRepository`](../../application/ports/email.repository.md#abstract-emaillogrepository).[`sentSince`](../../application/ports/email.repository.md#sentsince)

***

### PrismaEmailPreferenceRepository

email_preferences on Prisma (M23, from EmailPreferencesController).

#### Extends

- [`EmailPreferenceRepository`](../../application/ports/email.repository.md#abstract-emailpreferencerepository)

#### Constructors

##### Constructor

```ts
new PrismaEmailPreferenceRepository(unitOfWork): PrismaEmailPreferenceRepository;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `unitOfWork` | [`PrismaUnitOfWork`](../../../../shared/infrastructure/prisma/prisma-unit-of-work.md#prismaunitofwork) |

###### Returns

[`PrismaEmailPreferenceRepository`](#prismaemailpreferencerepository)

###### Overrides

[`EmailPreferenceRepository`](../../application/ports/email.repository.md#abstract-emailpreferencerepository).[`constructor`](../../application/ports/email.repository.md#constructor-1)

#### Methods

##### find()

```ts
find(userId): Prisma__email_preferencesClient<
  | {
}
| null, null, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Prisma__email_preferencesClient`\<
  \| \{
\}
  \| `null`, `null`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`EmailPreferenceRepository`](../../application/ports/email.repository.md#abstract-emailpreferencerepository).[`find`](../../application/ports/email.repository.md#find)

##### upsert()

```ts
upsert(userId, changes): Prisma__email_preferencesClient<{
}, never, DefaultArgs, PrismaClientOptions>;
```

The user's preferences with the changes, created with the schema's
defaults if missing; one upsert, so two first requests don't collide.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |
| `changes` | [`EmailPreferenceChanges`](../../application/ports/notification-records.md#emailpreferencechanges) |

###### Returns

`Prisma__email_preferencesClient`\<\{
\}, `never`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`EmailPreferenceRepository`](../../application/ports/email.repository.md#abstract-emailpreferencerepository).[`upsert`](../../application/ports/email.repository.md#upsert)
