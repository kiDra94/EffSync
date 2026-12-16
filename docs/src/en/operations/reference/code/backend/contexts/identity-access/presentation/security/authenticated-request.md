---
description: "contexts/identity-access/presentation/security/authenticated-request in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/presentation/security/authenticated-request

## Interfaces

### AuthenticatedRequest

The request after JwtAuthGuard: `req.user` is what JwtStrategy.validate returns.

#### Properties

| Property | Type |
| ------ | ------ |
| <a id="property-user"></a> `user` | [`AuthenticatedUser`](../../application/authenticated-user.md#authenticateduser) |
