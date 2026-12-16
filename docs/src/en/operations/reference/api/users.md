---
description: "The routes of User Management in EffSync's REST API, with their parameters and answers."
---

# User Management

<!-- generated from docs/openapi.json by docs/scripts/gen-api.mjs: change the backend, then npm run openapi:export (backend) and npm run gen:api (docs) -->

The routes with the tag `users`. [The overview](./) explains the sign-in and the errors all routes share.

## `GET /api/users` {#get-api-users}

Returns all users

Requires the permission manage_users.

**Sign-in:** bearer token

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `POST /api/users` {#post-api-users}

Creates a new user

Requires the permission manage_users.

**Sign-in:** bearer token

**Body** (`application/json`, required): [`CreateUserDto`](#schema-createuserdto)

| Answer | Description |
|---|---|
| `201` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `GET /api/users/profile` {#get-api-users-profile}

Returns the current user's profile with role

Requires the permission view_dashboard.

**Sign-in:** bearer token

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `GET /api/users/me/settings` {#get-api-users-me-settings}

Returns the current user's settings (theme and language)

Requires the permission view_dashboard.

**Sign-in:** bearer token

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `PATCH /api/users/me/settings` {#patch-api-users-me-settings}

Changes the current user's settings (theme and/or language)

Requires the permission view_dashboard.

**Sign-in:** bearer token

**Body** (`application/json`, required): [`UpdateUserSettingsDto`](#schema-updateusersettingsdto)

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `GET /api/users/me/permissions` {#get-api-users-me-permissions}

Returns all roles and permissions of the current user

Requires the permission view_dashboard.

**Sign-in:** bearer token

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `GET /api/users/{id}/permissions` {#get-api-users-id-permissions}

Returns all roles and permissions of a given user

Requires the permission manage_users.

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | string | yes | the user's id |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `POST /api/users/{id}/permissions` {#post-api-users-id-permissions}

Adds a new permission to a user

Body: permission_id, optionally valid_from and valid_to. Requires the permission manage_users.

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | string | yes | the user's id |

| Answer | Description |
|---|---|
| `201` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `GET /api/users/for-chat` {#get-api-users-for-chat}

Returns all users with minimal info for the chat

Requires the permission view_dashboard.

**Sign-in:** bearer token

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `GET /api/users/{id}` {#get-api-users-id}

Returns one user

Requires the permission manage_users. With roles: the user's role names (string[]), by role id.

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | string | yes | the user's id |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `PATCH /api/users/{id}` {#patch-api-users-id}

Updates a user

Requires the permission manage_users.

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | string | yes | the user's id |

**Body** (`application/json`, required): [`UpdateUserDto`](#schema-updateuserdto)

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `DELETE /api/users/{id}` {#delete-api-users-id}

Deletes a user

Requires the permission manage_users.

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | string | yes | the user's id |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `PATCH /api/users/me` {#patch-api-users-me}

Changes the current user's own first and last name

Requires the permission view_dashboard.

**Sign-in:** bearer token

**Body** (`application/json`, required): [`UpdateOwnProfileDto`](#schema-updateownprofiledto)

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `DELETE /api/users/{id}/two-factor` {#delete-api-users-id-two-factor}

Resets a user's two-factor authentication

Requires the permission manage_users.

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | the user's id |

| Answer | Description |
|---|---|
| `204` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `DELETE /api/users/{id}/permissions/{permissionId}` {#delete-api-users-id-permissions-permissionid}

Removes a permission from a user

Requires the permission manage_users.

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | string | yes | the user's id |
| `permissionId` | path | string | yes | the permission's id |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `POST /api/users/{id}/roles` {#post-api-users-id-roles}

Assigns a role to a user

Requires the permission manage_users.

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | string | yes | the user's id |

| Answer | Description |
|---|---|
| `201` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `DELETE /api/users/{id}/roles/{roleId}` {#delete-api-users-id-roles-roleid}

Removes a role from a user

Requires the permission manage_users.

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | string | yes | the user's id |
| `roleId` | path | string | yes | the role's id |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `PUT /api/users/me/avatar` {#put-api-users-me-avatar}

Upload the own profile picture (image, max. 1 MB)

**Sign-in:** bearer token

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Berechtigung |

## `DELETE /api/users/me/avatar` {#delete-api-users-me-avatar}

Delete the own profile picture

**Sign-in:** bearer token

| Answer | Description |
|---|---|
| `204` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Berechtigung |

## `GET /api/users/{id}/avatar` {#get-api-users-id-avatar}

A user's profile picture

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | the user's id |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Berechtigung |

## Schemas

### `CreateUserDto` {#schema-createuserdto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `email` | string (email) | yes | – | The e-mail address; the account signs in once it is confirmed. |
| `password` | string | yes | min length 7, max length 32 | 7–32 characters. |
| `firstname` | string | yes | min length 3 | At least 3 characters. |
| `lastname` | string | yes | min length 3 | At least 3 characters. |
| `username` | string | yes | min length 7, max length 32 | 7–32 characters, unique; others see it in the app. |

### `UpdateUserSettingsDto` {#schema-updateusersettingsdto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `theme` | `light` \| `dark` \| `system` | no | – | The look: light, dark, or as the device is set. |
| `language` | `de` \| `en` | no | – | The language of the app and of the mails. |
| `calendar_hide_completed` | boolean | no | – | The calendar leaves out completed tasks. |
| `calendar_only_mine` | boolean | no | – | The calendar shows only the user's own tasks. |
| `calendar_show_lessons` | boolean | no | – | The calendar shows the timetable's lessons. |
| `calendar_day_start` | number | no | minimum 0, maximum 12 | The hour the calendar's day view starts at, 0–12. |

### `UpdateUserDto` {#schema-updateuserdto}

No fields.

### `UpdateOwnProfileDto` {#schema-updateownprofiledto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `firstname` | string | no | min length 3 | The new first name, at least 3 characters; left out, it stays. |
| `lastname` | string | no | min length 3 | The new last name, at least 3 characters; left out, it stays. |
