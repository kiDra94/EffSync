---
description: "contexts/notifications/infrastructure/digest.jobs in EffSync's backend code: its exports and their doc comments."
---

# contexts/notifications/infrastructure/digest.jobs

## Classes

### DigestJobs

The digest's schedule (#161, P5): every day at 07:00 Vienna time, whatever
the server's time zone. The cron scheduler is registered by
`ScheduleModule.forRoot()` in AppModule. A failing run is logged.

#### Constructors

##### Constructor

```ts
new DigestJobs(digests): DigestJobs;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `digests` | [`DigestService`](../application/digest.service.md#digestservice) |

###### Returns

[`DigestJobs`](#digestjobs)

#### Methods

##### sendDigests()

```ts
sendDigests(): Promise<void>;
```

###### Returns

`Promise`\<`void`\>
