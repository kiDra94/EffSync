---
description: "The routes of Chat Messages in EffSync's REST API, with their parameters and answers."
---

# Chat Messages

<!-- generated from docs/openapi.json by docs/scripts/gen-api.mjs: change the backend, then npm run openapi:export (backend) and npm run gen:api (docs) -->

The routes with the tag `chat-messages`. [The overview](./) explains the sign-in and the errors all routes share.

## `GET /api/chat-rooms/{id}/messages` {#get-api-chat-rooms-id-messages}

A room's messages, oldest first (members only)

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | the chat room's id |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `POST /api/chat-rooms/{id}/messages` {#post-api-chat-rooms-id-messages}

Send a message to a room (members only)

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | the chat room's id |

| Answer | Description |
|---|---|
| `201` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `PATCH /api/chat-rooms/messages/{id}` {#patch-api-chat-rooms-messages-id}

Edit an own message

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | the message's id |

**Body** (`application/json`, required): [`UpdateChatMessageDto`](#schema-updatechatmessagedto)

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `DELETE /api/chat-rooms/messages/{id}` {#delete-api-chat-rooms-messages-id}

Delete an own message

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | the message's id |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## Schemas

### `UpdateChatMessageDto` {#schema-updatechatmessagedto}

No fields.
