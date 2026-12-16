---
description: "The routes of Rooms in EffSync's REST API, with their parameters and answers."
---

# Rooms

<!-- generated from docs/openapi.json by docs/scripts/gen-api.mjs: change the backend, then npm run openapi:export (backend) and npm run gen:api (docs) -->

The routes with the tag `rooms`. [The overview](./) explains the sign-in and the errors all routes share.

## `GET /api/rooms` {#get-api-rooms}

List the rooms

**Sign-in:** bearer token

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `POST /api/rooms` {#post-api-rooms}

Create a room

**Sign-in:** bearer token

**Body** (`application/json`, required): [`CreateRoomDto`](#schema-createroomdto)

| Answer | Description |
|---|---|
| `201` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `GET /api/rooms/{id}` {#get-api-rooms-id}

One room

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | the room's id |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `PATCH /api/rooms/{id}` {#patch-api-rooms-id}

Change a room

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | the room's id |

**Body** (`application/json`, required): [`UpdateRoomDto`](#schema-updateroomdto)

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `DELETE /api/rooms/{id}` {#delete-api-rooms-id}

Delete a room

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | number | yes | the room's id |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## Schemas

### `CreateRoomDto` {#schema-createroomdto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `name` | string | yes | – | The room's name. |
| `type` | string | no | – | The kind of room, such as a lab. |
| `capacity` | number | no | minimum 1 | How many people fit. |
| `building` | string | no | – | The building the room is in. |

### `UpdateRoomDto` {#schema-updateroomdto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `name` | string | no | – | The new name; left out, it stays; never empty. |
