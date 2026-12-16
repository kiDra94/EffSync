---
description: "contexts/task-management/application/ports/task-template.repository in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/application/ports/task-template.repository

## Classes

### `abstract` TaskTemplateRepository

Task templates (port; Prisma in infrastructure). Private per author (decision E1).

#### Extended by

- [`PrismaTaskTemplateRepository`](../../infrastructure/persistence/prisma-task-template.repository.md#prismatasktemplaterepository)

#### Constructors

##### Constructor

```ts
new TaskTemplateRepository(): TaskTemplateRepository;
```

###### Returns

[`TaskTemplateRepository`](#abstract-tasktemplaterepository)

#### Methods

##### create()

```ts
abstract create(fields, userId): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `fields` | [`TaskTemplateFields`](#tasktemplatefields) |
| `userId` | `number` |

###### Returns

`Promise`\<\{
\}\>

##### delete()

```ts
abstract delete(templateId): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `templateId` | `number` |

###### Returns

`Promise`\<`void`\>

##### detachTasks()

```ts
abstract detachTasks(templateId): Promise<void>;
```

Tasks created from the template keep everything but the link.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `templateId` | `number` |

###### Returns

`Promise`\<`void`\>

##### findAllOf()

```ts
abstract findAllOf(userId): Promise<object[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`object`[]\>

##### findAuthor()

```ts
abstract findAuthor(templateId): Promise<
  | {
  created_by: number;
}
| null>;
```

Only the author, for the ownership checks.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `templateId` | `number` |

###### Returns

`Promise`\<
  \| \{
  `created_by`: `number`;
\}
  \| `null`\>

##### findOne()

```ts
abstract findOne(templateId): Promise<
  | {
}
| null>;
```

The template with its author and the tasks created from it.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `templateId` | `number` |

###### Returns

`Promise`\<
  \| \{
\}
  \| `null`\>

##### update()

```ts
abstract update(templateId, fields): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `templateId` | `number` |
| `fields` | [`TaskTemplateFields`](#tasktemplatefields) |

###### Returns

`Promise`\<\{
\}\>

## Interfaces

### TaskTemplateFields

What a template stores (decision H2): a name and a description.

#### Properties

| Property | Type |
| ------ | ------ |
| <a id="property-description"></a> `description?` | `string` |
| <a id="property-name"></a> `name?` | `string` |
