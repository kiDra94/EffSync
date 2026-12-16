---
description: "EffSync's REST API: the sign-in, the errors, and every route by area."
---

# REST API

<!-- generated from docs/openapi.json by docs/scripts/gen-api.mjs: change the backend, then npm run openapi:export (backend) and npm run gen:api (docs) -->

EffSync API 1.0: 154 routes, all under `/api/`. This reference is generated from the backend's OpenAPI document, so it lists exactly what the code declares. Swagger UI shows the same at `/api` of a backend with `ENABLE_SWAGGER=true`.

## Sign-in

- **Bearer token:** almost every route wants `Authorization: Bearer <token>`. `POST /api/auth/login` returns the token (15 minutes); the app renews it in the background.
- **The refresh cookie:** only `POST /api/auth/refresh` and `POST /api/auth/logout` read it, only from the app's own origin, and the browser keeps it from scripts.
- Rights are checked on every request. A route answers `401` without a valid token, and `403` when the role or a permission is missing.

## Errors

| Answer | When |
|---|---|
| `400` | the body or a parameter is invalid; `message` lists what |
| `401` | no token, an expired one, or a wrong password |
| `403` | the role or permission is missing |
| `404` | the thing doesn't exist |
| `429` | a [rate limit](../rate-limits) was hit |

## Areas

| Area | Tag | Routes |
|---|---|---|
| [Authentication &amp; Authorization](./auth) | `auth` | 19 |
| [Chat Messages](./chat-messages) | `chat-messages` | 4 |
| [Chat Rooms](./chat-rooms) | `chat-rooms` | 11 |
| [Classes and their Members](./classes) | `classes` | 8 |
| [Dashboard Metrics](./metrics) | `metrics` | 6 |
| [Departments](./departments) | `departments` | 5 |
| [Document Management](./documents) | `documents` | 10 |
| [E-Mail Preferences](./email-preferences) | `email-preferences` | 2 |
| [Health Check](./health) | `health` | 1 |
| [Lesson Slots](./lesson-slots) | `lesson-slots` | 6 |
| [Permissions](./permissions) | `permissions` | 2 |
| [Personal Notes](./notes) | `notes` | 5 |
| [Roles](./roles) | `roles` | 3 |
| [Rooms](./rooms) | `rooms` | 5 |
| [Schedules](./schedules) | `schedules` | 5 |
| [Subjects](./subjects) | `subjects` | 5 |
| [Task Management](./tasks) | `tasks` | 30 |
| [User Management](./users) | `users` | 20 |
| [User Notifications](./notifications) | `notifications` | 7 |
