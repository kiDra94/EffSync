---
description: "contexts/notifications/application/digest.service in EffSync's backend code: its exports and their doc comments."
---

# contexts/notifications/application/digest.service

## Classes

### DigestService

The e-mail digest (#161, F13, P4): every user with the digest on and due
today gets one mail with their unread notifications since the last digest,
or none when there is nothing new.

#### Constructors

##### Constructor

```ts
new DigestService(digests, email): DigestService;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `digests` | [`DigestRepository`](ports/digest.repository.md#abstract-digestrepository) |
| `email` | [`EmailService`](email.service.md#emailservice) |

###### Returns

[`DigestService`](#digestservice)

#### Methods

##### sendDue()

```ts
sendDue(today?): Promise<number>;
```

One run. `today` decides who is due (weekly: Mondays in Vienna); the
windows use the database's clock. The number of digests sent.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `today?` | `Date` |

###### Returns

`Promise`\<`number`\>
