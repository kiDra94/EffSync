---
description: "contexts/identity-access/application/login-attempts in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/application/login-attempts

## Classes

### LoginAttempts

Failed sign-ins per account (#179, finding 1, D1): the limit per IP address
is high enough for a class behind one NAT address, so guessing one
account's password is limited here. After 5 failures in 15 minutes the
account is refused, also with the right password, until the oldest failure
leaves the window; a successful sign-in starts from zero. In memory: one
backend process (README), and a restart forgets the counts.

#### Constructors

##### Constructor

```ts
new LoginAttempts(clock?): LoginAttempts;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `clock?` | () => `number` |

###### Returns

[`LoginAttempts`](#loginattempts)

#### Accessors

##### size

###### Get Signature

```ts
get size(): number;
```

How many accounts have recent failures (for the tests).

###### Returns

`number`

#### Methods

##### assertAllowed()

```ts
assertAllowed(key): void;
```

Throws 429 ACCOUNT_LOCKED when the account has too many recent failures.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `key` | `string` |

###### Returns

`void`

##### recordFailure()

```ts
recordFailure(key): void;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `key` | `string` |

###### Returns

`void`

##### reset()

```ts
reset(key): void;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `key` | `string` |

###### Returns

`void`
