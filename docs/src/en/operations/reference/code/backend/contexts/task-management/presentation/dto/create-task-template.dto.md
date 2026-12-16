---
description: "contexts/task-management/presentation/dto/create-task-template.dto in EffSync's backend code: its exports and their doc comments."
---

# contexts/task-management/presentation/dto/create-task-template.dto

## Classes

### CreateTaskTemplateDto

A template is a name and a description (decision H2, M18).

#### Constructors

##### Constructor

```ts
new CreateTaskTemplateDto(): CreateTaskTemplateDto;
```

###### Returns

[`CreateTaskTemplateDto`](#createtasktemplatedto)

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-description"></a> `description?` | `string` | The text a task created from it gets as its description. |
| <a id="property-name"></a> `name` | `string` | The template's name; a task created from it gets it as its title. |
