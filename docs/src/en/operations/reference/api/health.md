---
description: "The routes of Health Check in EffSync's REST API, with their parameters and answers."
---

# Health Check

<!-- generated from docs/openapi.json by docs/scripts/gen-api.mjs: change the backend, then npm run openapi:export (backend) and npm run gen:api (docs) -->

The routes with the tag `health`. [The overview](./) explains the sign-in and the errors all routes share.

## `GET /api/health` {#get-api-health}

Whether the backend and its database answer

**Sign-in:** none

| Answer | Description |
|---|---|
| `200` | &#123; "status": "ok" &#125; |
| `503` | The database doesn't answer |
