---
description: "utils/roles in EffSync's frontend code: its exports and their doc comments."
---

# utils/roles

## Variables

### ROLE\_KEYS

```ts
const ROLE_KEYS: object;
```

Role names in the app's language. The database names its roles in English
("Teacher"); the interface shows them through role.* in the locale files.
Written out, so check:i18n sees every key in use.

#### Type Declaration

| Name | Type | Default value |
| ------ | ------ | ------ |
| <a id="property-admin"></a> `admin` | `string` | `'role.admin'` |
| <a id="property-student"></a> `student` | `string` | `'role.student'` |
| <a id="property-superuser"></a> `superuser` | `string` | `'role.superuser'` |
| <a id="property-teacher"></a> `teacher` | `string` | `'role.teacher'` |

## Functions

### roleLabel()

```ts
function roleLabel(t, name): any;
```

A role's name for the interface (#179, finding 6): the text for a role the
app knows, the role's own name for any other, '' without one.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `t` | `any` |
| `name` | `any` |

#### Returns

`any`
