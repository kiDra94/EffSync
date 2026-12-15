---
description: "api/schoolOrganization in EffSync's frontend code: its exports and their doc comments."
---

# api/schoolOrganization

## Variables

### classesApi

```ts
const classesApi: object;
```

The classes, and their students and teachers, each replaced as a whole
(decision D2).

#### Type Declaration

| Name | Type |
| ------ | ------ |
| <a id="property-assignable"></a> `assignable()` | () => `Promise`\<`any`\> |
| <a id="property-create"></a> `create()` | (`data`) => `Promise`\<`any`\> |
| <a id="property-get"></a> `get()` | (`id`) => `Promise`\<`any`\> |
| <a id="property-list"></a> `list()` | () => `Promise`\<`any`\> |
| <a id="property-remove"></a> `remove()` | (`id`) => `Promise`\<`any`\> |
| <a id="property-replacestudents"></a> `replaceStudents()` | (`id`, `studentIds`) => `Promise`\<`any`\> |
| <a id="property-replaceteachers"></a> `replaceTeachers()` | (`id`, `teacherIds`) => `Promise`\<`any`\> |
| <a id="property-update"></a> `update()` | (`id`, `data`) => `Promise`\<`any`\> |

***

### departmentsApi

```ts
const departmentsApi: object;
```

The departments: list, get, create, update, remove.

#### Type Declaration

| Name | Type |
| ------ | ------ |
| <a id="property-create-1"></a> `create()` | (`data`) => `Promise`\<`any`\> |
| <a id="property-get-1"></a> `get()` | (`id`) => `Promise`\<`any`\> |
| <a id="property-list-1"></a> `list()` | () => `Promise`\<`any`\> |
| <a id="property-remove-1"></a> `remove()` | (`id`) => `Promise`\<`any`\> |
| <a id="property-update-1"></a> `update()` | (`id`, `data`) => `Promise`\<`any`\> |

***

### roomsApi

```ts
const roomsApi: object;
```

The rooms: list, get, create, update, remove.

#### Type Declaration

| Name | Type |
| ------ | ------ |
| <a id="property-create-2"></a> `create()` | (`data`) => `Promise`\<`any`\> |
| <a id="property-get-2"></a> `get()` | (`id`) => `Promise`\<`any`\> |
| <a id="property-list-2"></a> `list()` | () => `Promise`\<`any`\> |
| <a id="property-remove-2"></a> `remove()` | (`id`) => `Promise`\<`any`\> |
| <a id="property-update-2"></a> `update()` | (`id`, `data`) => `Promise`\<`any`\> |

***

### schedulesApi

```ts
const schedulesApi: object;
```

The timetables: list, get, create, update, remove.

#### Type Declaration

| Name | Type |
| ------ | ------ |
| <a id="property-create-3"></a> `create()` | (`data`) => `Promise`\<`any`\> |
| <a id="property-get-3"></a> `get()` | (`id`) => `Promise`\<`any`\> |
| <a id="property-list-3"></a> `list()` | () => `Promise`\<`any`\> |
| <a id="property-remove-3"></a> `remove()` | (`id`) => `Promise`\<`any`\> |
| <a id="property-update-3"></a> `update()` | (`id`, `data`) => `Promise`\<`any`\> |

***

### subjectsApi

```ts
const subjectsApi: object;
```

The subjects: list, get, create, update, remove.

#### Type Declaration

| Name | Type |
| ------ | ------ |
| <a id="property-create-4"></a> `create()` | (`data`) => `Promise`\<`any`\> |
| <a id="property-get-4"></a> `get()` | (`id`) => `Promise`\<`any`\> |
| <a id="property-list-4"></a> `list()` | () => `Promise`\<`any`\> |
| <a id="property-remove-4"></a> `remove()` | (`id`) => `Promise`\<`any`\> |
| <a id="property-update-4"></a> `update()` | (`id`, `data`) => `Promise`\<`any`\> |
