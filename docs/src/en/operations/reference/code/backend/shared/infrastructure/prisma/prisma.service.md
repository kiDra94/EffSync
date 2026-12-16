---
description: "shared/infrastructure/prisma/prisma.service in EffSync's backend code: its exports and their doc comments."
---

# shared/infrastructure/prisma/prisma.service

## Classes

### PrismaService

The Prisma client on a pg pool; a user's password hash and Google id stay out
of every answer unless a query asks for them.

#### Extends

- `PrismaClient`\<`PrismaOptions`\>

#### Implements

- `OnModuleInit`
- `OnModuleDestroy`

#### Indexable

```ts
[K: symbol]: object
```

#### Constructors

##### Constructor

```ts
new PrismaService(): PrismaService;
```

###### Returns

[`PrismaService`](#prismaservice)

###### Overrides

`PrismaClient<PrismaOptions>.constructor`

#### Methods

##### onModuleDestroy()

```ts
onModuleDestroy(): Promise<void>;
```

###### Returns

`Promise`\<`void`\>

###### Implementation of

`OnModuleDestroy.onModuleDestroy`

##### onModuleInit()

```ts
onModuleInit(): Promise<void>;
```

###### Returns

`Promise`\<`void`\>

###### Implementation of

`OnModuleInit.onModuleInit`
