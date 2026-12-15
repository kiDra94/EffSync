---
description: "The routes of Dashboard Metrics in EffSync's REST API, with their parameters and answers."
---

# Dashboard Metrics

<!-- generated from docs/openapi.json by docs/scripts/gen-api.mjs: change the backend, then npm run openapi:export (backend) and npm run gen:api (docs) -->

The routes with the tag `metrics`. [The overview](./) explains the sign-in and the errors all routes share.

## `GET /api/metrics/status-distribution` {#get-api-metrics-status-distribution}

FA-32: tasks per status (donut chart).

**Sign-in:** bearer token

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `GET /api/metrics/task-progress` {#get-api-metrics-task-progress}

FA-31: total, open, completed and overdue tasks.

**Sign-in:** bearer token

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `GET /api/metrics/tasks-by-status` {#get-api-metrics-tasks-by-status}

The tasks grouped by status.

**Sign-in:** bearer token

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `GET /api/metrics/projects` {#get-api-metrics-projects}

FA-30, FA-34: active projects with their progress (M24).

**Sign-in:** bearer token

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `GET /api/metrics/top-members` {#get-api-metrics-top-members}

FA-35: the top 5 members by completed tasks (M24).

**Sign-in:** bearer token

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |

## `GET /api/metrics/trends` {#get-api-metrics-trends}

FA-33: created and completed tasks per week or month (M24).

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `period` | query | `week` \| `month` | no | Count per week or per month; week by default |

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |
| `403` | Fehlende Rolle oder Berechtigung |
