---
description: "api/taskTemplates in EffSync's frontend code: its exports and their doc comments."
---

# api/taskTemplates

## Functions

### createTaskTemplate()

```ts
function createTaskTemplate(templateData): Promise<any>;
```

Creates a template.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `templateData` | `any` |

#### Returns

`Promise`\<`any`\>

***

### deleteTaskTemplate()

```ts
function deleteTaskTemplate(template_id): Promise<any>;
```

Deletes a template.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `template_id` | `any` |

#### Returns

`Promise`\<`any`\>

***

### fetchTaskTemplateById()

```ts
function fetchTaskTemplateById(template_id): Promise<any>;
```

One template.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `template_id` | `any` |

#### Returns

`Promise`\<`any`\>

***

### fetchTaskTemplates()

```ts
function fetchTaskTemplates(): Promise<any[]>;
```

The user's own templates.

#### Returns

`Promise`\<`any`[]\>

***

### updateTaskTemplate()

```ts
function updateTaskTemplate(template_id, templateData): Promise<any>;
```

Changes a template.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `template_id` | `any` |
| `templateData` | `any` |

#### Returns

`Promise`\<`any`\>
