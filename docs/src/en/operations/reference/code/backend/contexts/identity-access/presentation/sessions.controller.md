---
description: "contexts/identity-access/presentation/sessions.controller in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/presentation/sessions.controller

## Classes

### SessionsController

#165: the own active sessions in the profile. Under /auth (decision D1),
because the browser sends the refresh cookie only there and the list needs
it to mark "dieses Gerät". Both routes need the Bearer token, so the CSRF
protection by design holds (T13).

#### Constructors

##### Constructor

```ts
new SessionsController(sessions): SessionsController;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `sessions` | [`SessionService`](../application/session.service.md#sessionservice) |

###### Returns

[`SessionsController`](#sessionscontroller)

#### Methods

##### list()

```ts
list(req): Promise<SessionView[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `req` | [`AuthenticatedRequest`](security/authenticated-request.md#authenticatedrequest) & `Request`\<`ParamsDictionary`, `any`, `any`, `ParsedQs`, `Record`\<`string`, `any`\>\> |

###### Returns

`Promise`\<[`SessionView`](../application/session.service.md#sessionview)[]\>

##### revoke()

```ts
revoke(req, id): Promise<void>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `req` | [`AuthenticatedRequest`](security/authenticated-request.md#authenticatedrequest) |
| `id` | `string` |

###### Returns

`Promise`\<`void`\>
