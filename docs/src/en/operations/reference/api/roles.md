---
description: "The routes of Roles in EffSync's REST API, with their parameters and answers."
---

# Roles

<!-- generated from docs/openapi.json by docs/scripts/gen-api.mjs: change the backend, then npm run openapi:export (backend) and npm run gen:api (docs) -->

The routes with the tag `roles`. [The overview](./) explains the sign-in and the errors all routes share.

## `GET /api/roles` {#get-api-roles}

Returns all available roles

Requires the permission manage_users.

**Sign-in:** bearer token

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `GET /api/roles/{id}` {#get-api-roles-id}

Returns one role with its permissions

Requires the permission manage_users.

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | string | yes | the role's id |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `PUT /api/roles/{id}/permissions` {#put-api-roles-id-permissions}

Sets a role's permissions and their flags (Superuser)

Requires the Superuser role and manage_system. Flags belong to the permission, for every role.

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | the role's id |

**Body** (`application/json`, required): [`SetRolePermissionsDto`](#schema-setrolepermissionsdto)

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## Schemas

### `SetRolePermissionsDto` {#schema-setrolepermissionsdto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `permissions` | [`RolePermissionEntryDto`](#schema-rolepermissionentrydto)[] | yes | – | Every permission the role has afterwards; one that is left out is taken away. |

### `RolePermissionEntryDto` {#schema-rolepermissionentrydto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `permission_id` | number | yes | minimum 1 | The permission, by its id (GET /api/permissions). |
| `flags` | number | no | minimum 0, maximum 7 | 4 = READ, 2 = WRITE, 1 = EXECUTE; left out, the permission keeps its flags |
