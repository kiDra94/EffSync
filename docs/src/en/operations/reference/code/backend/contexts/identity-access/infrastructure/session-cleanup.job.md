---
description: "contexts/identity-access/infrastructure/session-cleanup.job in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/infrastructure/session-cleanup.job

## Classes

### SessionCleanupJob

Removes expired refresh tokens once a night, so `refresh_tokens` stays
bounded (M12). The cron scheduler is registered by `ScheduleModule.forRoot()`
in AppModule; it runs every `@Cron` in the app.

#### Constructors

##### Constructor

```ts
new SessionCleanupJob(sessions): SessionCleanupJob;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `sessions` | [`SessionService`](../application/session.service.md#sessionservice) |

###### Returns

[`SessionCleanupJob`](#sessioncleanupjob)

#### Methods

##### run()

```ts
run(): Promise<void>;
```

###### Returns

`Promise`\<`void`\>
