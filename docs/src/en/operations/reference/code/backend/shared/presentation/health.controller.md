---
description: "shared/presentation/health.controller in EffSync's backend code: its exports and their doc comments."
---

# shared/presentation/health.controller

## Classes

### HealthController

GET /api/health (#173, D7): public, for the container health check and the
deployment's smoke test. It tells only whether the backend and its database
answer, nothing about users or the version.

#### Constructors

##### Constructor

```ts
new HealthController(database): HealthController;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `database` | [`DatabaseHealth`](../application/database-health.md#abstract-databasehealth) |

###### Returns

[`HealthController`](#healthcontroller)

#### Methods

##### check()

```ts
check(): Promise<{
  status: "ok";
}>;
```

###### Returns

`Promise`\<\{
  `status`: `"ok"`;
\}\>
