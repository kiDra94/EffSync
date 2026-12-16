---
description: "The routes of User Notifications in EffSync's REST API, with their parameters and answers."
---

# User Notifications

<!-- generated from docs/openapi.json by docs/scripts/gen-api.mjs: change the backend, then npm run openapi:export (backend) and npm run gen:api (docs) -->

The routes with the tag `notifications`. [The overview](./) explains the sign-in and the errors all routes share.

## `GET /api/notifications` {#get-api-notifications}

One page of the current user's notifications, newest first

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `is_read` | query | boolean | no | true: only read notifications; false: only unread ones; left out: all. |
| `page` | query | number | no | The page, from 1. |
| `limit` | query | number | no | Notifications per page, at most 100. |

| Answer | Description |
|---|---|
| `200` | Notifications retrieved successfully |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `POST /api/notifications` {#post-api-notifications}

Create a notification (admin/system)

**Sign-in:** bearer token

**Body** (`application/json`, required): [`CreateNotificationDto`](#schema-createnotificationdto)

| Answer | Description |
|---|---|
| `201` | Notification created successfully |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |
| `404` | User not found |

## `GET /api/notifications/unread-count` {#get-api-notifications-unread-count}

Get unread notification count

**Sign-in:** bearer token

| Answer | Description |
|---|---|
| `200` | Unread count retrieved successfully |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `GET /api/notifications/{id}` {#get-api-notifications-id}

Get notification by ID

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | the notification's id |

| Answer | Description |
|---|---|
| `200` | Notification retrieved successfully |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |
| `404` | Notification not found |

## `DELETE /api/notifications/{id}` {#delete-api-notifications-id}

Delete notification

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | the notification's id |

| Answer | Description |
|---|---|
| `200` | Notification deleted successfully |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |
| `404` | Notification not found |

## `PATCH /api/notifications/{id}/read` {#patch-api-notifications-id-read}

Mark notification as read

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | the notification's id |

| Answer | Description |
|---|---|
| `200` | Notification marked as read |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |
| `404` | Notification not found |

## `PATCH /api/notifications/mark-all-read` {#patch-api-notifications-mark-all-read}

Mark all notifications as read

**Sign-in:** bearer token

| Answer | Description |
|---|---|
| `200` | All notifications marked as read |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## Schemas

### `CreateNotificationDto` {#schema-createnotificationdto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `user_id` | number | yes | – | The user who gets the notification. |
| `type` | string | yes | – | The kind of notification, such as task_assigned. |
| `text` | string | yes | – | The text the user sees. |
| `is_read` | boolean | no | – | Whether it starts as read; unread by default. |
