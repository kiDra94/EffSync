---
description: "contexts/task-management/application/task-templates.service in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/application/task-templates.service

## Classes

### TaskTemplatesService

Task templates (T110, 07_…:221-225): a task saved as a name and a
description (decision H2), private to its author (decision E1).

#### Constructors

##### Constructor

```ts
new TaskTemplatesService(templates, unitOfWork): TaskTemplatesService;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `templates` | [`TaskTemplateRepository`](ports/task-template.repository.md#abstract-tasktemplaterepository) |
| `unitOfWork` | [`UnitOfWork`](../../../shared/application/unit-of-work.md#abstract-unitofwork) |

###### Returns

[`TaskTemplatesService`](#tasktemplatesservice)

#### Methods

##### assertOwner()

```ts
assertOwner(templateId, userId): Promise<void>;
```

404 unless the template is the user's (E1); reads only the author.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `templateId` | `number` |
| `userId` | `number` |

###### Returns

`Promise`\<`void`\>

##### create()

```ts
create(fields, userId): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `fields` | [`TaskTemplateFields`](ports/task-template.repository.md#tasktemplatefields) |
| `userId` | `number` |

###### Returns

`Promise`\<\{
\}\>

##### findAll()

```ts
findAll(userId): Promise<object[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `userId` | `number` |

###### Returns

`Promise`\<`object`[]\>

##### findOne()

```ts
findOne(templateId, userId): Promise<{
}>;
```

The author's template; someone else's is a 404 like a missing one.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `templateId` | `number` |
| `userId` | `number` |

###### Returns

`Promise`\<\{
\}\>

##### remove()

```ts
remove(templateId, userId): Promise<{
  message: string;
  template_id: number;
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `templateId` | `number` |
| `userId` | `number` |

###### Returns

`Promise`\<\{
  `message`: `string`;
  `template_id`: `number`;
\}\>

##### update()

```ts
update(
   templateId, 
   userId, 
   fields
): Promise<{
}>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `templateId` | `number` |
| `userId` | `number` |
| `fields` | [`TaskTemplateFields`](ports/task-template.repository.md#tasktemplatefields) |

###### Returns

`Promise`\<\{
\}\>
