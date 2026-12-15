---
description: "The routes of Chat Rooms in EffSync's REST API, with their parameters and answers."
---

# Chat Rooms

<!-- generated from docs/openapi.json by docs/scripts/gen-api.mjs: change the backend, then npm run openapi:export (backend) and npm run gen:api (docs) -->

The routes with the tag `chat-rooms`. [The overview](./) explains the sign-in and the errors all routes share.

## `GET /api/chat-rooms` {#get-api-chat-rooms}

The requester's chat rooms (active memberships)

#160: each room has unread_count, the others' messages after the requester's read marker (or after joining). In direct chats each member carries last_read_message_id; group rooms carry no read markers.

**Sign-in:** bearer token

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `POST /api/chat-rooms` {#post-api-chat-rooms}

Create a group chat with the requester as creator

**Sign-in:** bearer token

**Body** (`application/json`, required): [`CreateChatRoomDto`](#schema-createchatroomdto)

| Answer | Description |
|---|---|
| `201` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `POST /api/chat-rooms/direct` {#post-api-chat-rooms-direct}

The one DM with this user, created on the first call (T113, M21).

**Sign-in:** bearer token

**Body** (`application/json`, required): [`OpenDirectChatDto`](#schema-opendirectchatdto)

| Answer | Description |
|---|---|
| `201` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `POST /api/chat-rooms/task/{taskId}` {#post-api-chat-rooms-task-taskid}

The task's chat, created on the first call (T29, M21).

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `taskId` | path | number | yes | the task's id |

| Answer | Description |
|---|---|
| `201` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `POST /api/chat-rooms/class/{classId}` {#post-api-chat-rooms-class-classid}

The class's chat, created on the first call (T29, decision D2, M21).

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `classId` | path | number | yes | the class's id |

| Answer | Description |
|---|---|
| `201` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `POST /api/chat-rooms/{id}/read` {#post-api-chat-rooms-id-read}

Mark the room read up to a message (members only)

#160: moves the requester's read marker (last_read_message_id) to message_id, the newest message the client has shown (without it, the room's newest), at most the room's newest and never backwards. When the marker moves in a direct chat, the room's sockets get room:read &#123; roomId, userId, messageId &#125;. 404 for an unknown room, 403 without an active membership, 400 for a message_id below 1.

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | the chat room's id |

**Body** (`application/json`, required): [`MarkReadDto`](#schema-markreaddto)

| Answer | Description |
|---|---|
| `201` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `GET /api/chat-rooms/{id}` {#get-api-chat-rooms-id}

One chat room (members only)

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | the chat room's id |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `PATCH /api/chat-rooms/{id}` {#patch-api-chat-rooms-id}

Rename a chat room (creator only)

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | the chat room's id |

**Body** (`application/json`, required): [`UpdateChatRoomDto`](#schema-updatechatroomdto)

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `DELETE /api/chat-rooms/{id}` {#delete-api-chat-rooms-id}

Delete a chat room with its messages (creator only)

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | the chat room's id |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `POST /api/chat-rooms/{id}/members` {#post-api-chat-rooms-id-members}

Add a member (creator only)

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | the chat room's id |

**Body** (`application/json`, required): [`AddChatMemberDto`](#schema-addchatmemberdto)

| Answer | Description |
|---|---|
| `201` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `DELETE /api/chat-rooms/{id}/members/{userId}` {#delete-api-chat-rooms-id-members-userid}

Leave a room, or remove a member as its creator

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | the chat room's id |
| `userId` | path | number | yes | the user's id |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## Schemas

### `CreateChatRoomDto` {#schema-createchatroomdto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `name` | string | no | – | The room's name. |
| `task_id` | number | no | – | Ignored: a task's chat opens through its own route. |
| `class_id` | number | no | – | Ignored: a class's chat opens through its own route. |
| `is_private` | boolean | no | – | Marks the room as private; direct chats are, task and class chats are not. |
| `direct_chat_hash` | string | no | – | Ignored: POST /api/chat-rooms/direct opens direct chats. |

### `OpenDirectChatDto` {#schema-opendirectchatdto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `user_id` | number | yes | minimum 1 | The other person of the direct chat. |

### `MarkReadDto` {#schema-markreaddto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `message_id` | number | no | minimum 1 | The newest message the client has shown; without it, the room's newest. Capped at the room's newest message. |

### `UpdateChatRoomDto` {#schema-updatechatroomdto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `name` | string | no | – | The room's new name. |

### `AddChatMemberDto` {#schema-addchatmemberdto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `userId` | number | yes | – | The user who joins the room. |
