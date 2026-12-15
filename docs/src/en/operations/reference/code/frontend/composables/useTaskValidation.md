---
description: "composables/useTaskValidation in EffSync's frontend code: its exports and their doc comments."
---

# composables/useTaskValidation

## Functions

### useTaskValidation()

```ts
function useTaskValidation(existingTasks?): object;
```

The task form's checks. #147 FE10: the messages are message keys
(validation.*), translated where they are shown; a deadline is a local
date and time (decision K5).

#### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `existingTasks?` | `any`[] | `[]` |

#### Returns

`object`

| Name | Type | Default value |
| ------ | ------ | ------ |
| `clearAllErrors()` | () => `void` | - |
| `clearError()` | (`field`) => `void` | - |
| `errors` | `object` | - |
| `errors.deadline` | `string` | `''` |
| `errors.description` | `string` | `''` |
| `errors.progress` | `string` | `''` |
| `errors.status` | `string` | `''` |
| `errors.title` | `string` | `''` |
| `hasErrors` | `ComputedRef`\<`boolean`\> | - |
| `validateAll()` | (`taskData`, `currentTaskId`) => `boolean` | - |
| `validateDeadline()` | (`deadline`) => `boolean` | - |
| `validateDescription()` | (`description`, `priorityId`) => `boolean` | - |
| `validateProgress()` | (`progress`) => `boolean` | - |
| `validateStatusProgress()` | (`status`, `progress`) => `boolean` | - |
| `validateTitle()` | (`title`, `currentTaskId`) => `boolean` | - |
| `warnings` | `object` | - |
| `warnings.deadline` | `string` | `''` |
| `warnings.status` | `string` | `''` |
