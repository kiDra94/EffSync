---
description: "contexts/identity-access/presentation/security/foreign-origin.middleware in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/presentation/security/foreign-origin.middleware

## Classes

### ForeignOriginMiddleware

Login CSRF (decision C6), #174 SR12 (L9): a login from another site is
refused as middleware, before every guard. In the handler it came after
LocalAuthGuard and the global throttler, so a foreign page could run
bcrypt and use up the login throttle of the victim's address with the
victim's own browser.

#### Implements

- `NestMiddleware`

#### Constructors

##### Constructor

```ts
new ForeignOriginMiddleware(): ForeignOriginMiddleware;
```

###### Returns

[`ForeignOriginMiddleware`](#foreignoriginmiddleware)

#### Methods

##### use()

```ts
use(
   req, 
   _res, 
   next
): void;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `req` | `Request` |
| `_res` | `Response` |
| `next` | `NextFunction` |

###### Returns

`void`

###### Implementation of

`NestMiddleware.use`
