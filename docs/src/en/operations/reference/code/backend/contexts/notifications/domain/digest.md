---
description: "contexts/notifications/domain/digest in EffSync's backend code: its exports and their doc comments."
---

# contexts/notifications/domain/digest

## Interfaces

### DigestNotification

A notification as the digest reads it.

#### Properties

| Property | Type |
| ------ | ------ |
| <a id="property-chat-room-id"></a> `chat_room_id` | `number` \| `null` |
| <a id="property-created-at"></a> `created_at` | `Date` \| `null` |
| <a id="property-text"></a> `text` | `string` \| `null` |
| <a id="property-type"></a> `type` | `string` \| `null` |

***

### DigestSection

One group of the digest mail, at most ten lines.

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-group"></a> `group` | [`DigestGroup`](#digestgroup) | - |
| <a id="property-lines"></a> `lines` | `DigestLine`[] | - |
| <a id="property-more"></a> `more` | `number` | Lines left out after the first ten ("und N weitere"). |

## Type Aliases

### DigestFrequency

```ts
type DigestFrequency = "daily" | "weekly";
```

The e-mail digest (#161, F13): which users are due, the window they get,
and their unread notifications grouped like the bell (P4).

***

### DigestGroup

```ts
type DigestGroup = "tasks" | "deadlines" | "documents" | "chat" | "other";
```

The groups of the digest mail, the same as the bell's.

## Variables

### DIGEST\_TIME\_ZONE

```ts
const DIGEST_TIME_ZONE: "Europe/Vienna" = "Europe/Vienna";
```

The time zone the digest runs in (P5).

## Functions

### buildDigest()

```ts
function buildDigest(notifications): object;
```

The notifications (oldest first) as sections, newest line first. Chat
notifications become one line per room with their number and the newest
message (R5); without a room each is its own line.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `notifications` | [`DigestNotification`](#digestnotification)[] |

#### Returns

`object`

| Name | Type |
| ------ | ------ |
| `sections` | [`DigestSection`](#digestsection)[] |
| `total` | `number` |

***

### digestFrequency()

```ts
function digestFrequency(stored): DigestFrequency;
```

A stored frequency as one the digest knows; anything else is weekly (P3).

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `stored` | `string` \| `null` |

#### Returns

[`DigestFrequency`](#digestfrequency)

***

### digestGroup()

```ts
function digestGroup(type): DigestGroup;
```

A notification's group, the same rule as the bell's.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `type` | `string` \| `null` |

#### Returns

[`DigestGroup`](#digestgroup)

***

### digestWindowStart()

```ts
function digestWindowStart(
   frequency, 
   lastDigestAt, 
   now
): Date;
```

From the last digest, or one day or one week back without one.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `frequency` | [`DigestFrequency`](#digestfrequency) |
| `lastDigestAt` | `Date` \| `null` |
| `now` | `Date` |

#### Returns

`Date`

***

### isDigestDue()

```ts
function isDigestDue(frequency, now): boolean;
```

Daily users every day, weekly users on Mondays (Vienna time).

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `frequency` | [`DigestFrequency`](#digestfrequency) |
| `now` | `Date` |

#### Returns

`boolean`
