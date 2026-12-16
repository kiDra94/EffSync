---
description: "contexts/task-management/presentation/dto/update-task-template.dto in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/presentation/dto/update-task-template.dto

## Classes

### UpdateTaskTemplateDto

Body of PATCH /api/tasks/templates/\{templateId\}.

#### Extends

- `Partial`\<[`CreateTaskTemplateDto`](create-task-template.dto.md#createtasktemplatedto)\>

#### Constructors

##### Constructor

```ts
new UpdateTaskTemplateDto(...args): UpdateTaskTemplateDto;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| ...`args` | `any`[] |

###### Returns

[`UpdateTaskTemplateDto`](#updatetasktemplatedto)

###### Inherited from

`PartialType(CreateTaskTemplateDto).constructor`

#### Properties

| Property | Type | Description | Inherited from |
| ------ | ------ | ------ | ------ |
| <a id="property-description"></a> `description?` | `string` | The text a task created from it gets as its description. | [`CreateTaskTemplateDto`](create-task-template.dto.md#createtasktemplatedto).[`description`](create-task-template.dto.md#property-description) |
| <a id="property-name"></a> `name?` | `string` | The template's name; a task created from it gets it as its title. | [`CreateTaskTemplateDto`](create-task-template.dto.md#createtasktemplatedto).[`name`](create-task-template.dto.md#property-name) |
