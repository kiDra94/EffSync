---
description: "contexts/identity-access/presentation/security/auth-throttle in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/presentation/security/auth-throttle

## Functions

### AuthThrottle()

```ts
function AuthThrottle(): MethodDecorator & ClassDecorator;
```

The throttle of login, registration, password and 2FA routes.

#### Returns

`MethodDecorator` & `ClassDecorator`

***

### authThrottleLimit()

```ts
function authThrottleLimit(): number;
```

The limit per IP address of the sign-in routes (#179, finding 1, D1):
AUTH_THROTTLE_LIMIT, else 20 a minute, high enough for a class behind one
school NAT address. Read on every request, so a test can set it; the
failed sign-ins per account are limited on their own (LoginAttempts).

#### Returns

`number`
