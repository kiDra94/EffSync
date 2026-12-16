---
description: "contexts/task-management/infrastructure/persistence/prisma-task-template.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/infrastructure/persistence/prisma-task-template.repository

## Classes

### PrismaTaskTemplateRepository

Task templates on Prisma (M18: the include fixed, name and description only).

#### Extends

- [`TaskTemplateRepository`](../../application/ports/task-template.repository.md#abstract-tasktemplaterepository)

#### Constructors

##### Constructor

```ts
new PrismaTaskTemplateRepository(unitOfWork): PrismaTaskTemplateRepository;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `unitOfWork` | [`PrismaUnitOfWork`](../../../../shared/infrastructure/prisma/prisma-unit-of-work.md#prismaunitofwork) |

###### Returns

[`PrismaTaskTemplateRepository`](#prismatasktemplaterepository)

###### Overrides

[`TaskTemplateRepository`](../../application/ports/task-template.repository.md#abstract-tasktemplaterepository).[`constructor`](../../application/ports/task-template.repository.md#constructor)

#### Methods

##### create()

```ts
create(fields, userId): Prisma__task_templatesClient<object & object, never, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `fields` | [`TaskTemplateFields`](../../application/ports/task-template.repository.md#tasktemplatefields) |
| `userId` | `number` |

###### Returns

`Prisma__task_templatesClient`\<`object` & `object`, `never`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`TaskTemplateRepository`](../../application/ports/task-template.repository.md#abstract-tasktemplaterepository).[`create`](../../application/ports/task-template.repository.md#create)

##### delete()

```ts
delete(templateId): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `templateId` | `number` |

###### Returns

`Promise`\<`void`\>

###### Overrides

[`TaskTemplateRepository`](../../application/ports/task-template.repository.md#abstract-tasktemplaterepository).[`delete`](../../application/ports/task-template.repository.md#delete)

##### detachTasks()

```ts
detachTasks(templateId): Promise<void>;
```

Tasks created from the template keep everything but the link.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `templateId` | `number` |

###### Returns

`Promise`\<`void`\>

###### Overrides

[`TaskTemplateRepository`](../../application/ports/task-template.repository.md#abstract-tasktemplaterepository).[`detachTasks`](../../application/ports/task-template.repository.md#detachtasks)

##### findAllOf()

```ts
findAllOf(userId): PrismaPromise<(object & object)[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`PrismaPromise`\<(`object` & `object`)[]\>

###### Overrides

[`TaskTemplateRepository`](../../application/ports/task-template.repository.md#abstract-tasktemplaterepository).[`findAllOf`](../../application/ports/task-template.repository.md#findallof)

##### findAuthor()

```ts
findAuthor(templateId): Prisma__task_templatesClient<
  | {
  created_by: number;
}
| null, null, DefaultArgs, PrismaClientOptions>;
```

Only the author, for the ownership checks.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `templateId` | `number` |

###### Returns

`Prisma__task_templatesClient`\<
  \| \{
  `created_by`: `number`;
\}
  \| `null`, `null`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`TaskTemplateRepository`](../../application/ports/task-template.repository.md#abstract-tasktemplaterepository).[`findAuthor`](../../application/ports/task-template.repository.md#findauthor)

##### findOne()

```ts
findOne(templateId): Prisma__task_templatesClient<object & object | null, null, DefaultArgs, PrismaClientOptions>;
```

The template with its author and the tasks created from it.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `templateId` | `number` |

###### Returns

`Prisma__task_templatesClient`\<`object` & `object` \| `null`, `null`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`TaskTemplateRepository`](../../application/ports/task-template.repository.md#abstract-tasktemplaterepository).[`findOne`](../../application/ports/task-template.repository.md#findone)

##### update()

```ts
update(templateId, fields): Prisma__task_templatesClient<object & object, never, DefaultArgs, PrismaClientOptions>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `templateId` | `number` |
| `fields` | [`TaskTemplateFields`](../../application/ports/task-template.repository.md#tasktemplatefields) |

###### Returns

`Prisma__task_templatesClient`\<`object` & `object`, `never`, `DefaultArgs`, `PrismaClientOptions`\>

###### Overrides

[`TaskTemplateRepository`](../../application/ports/task-template.repository.md#abstract-tasktemplaterepository).[`update`](../../application/ports/task-template.repository.md#update)
