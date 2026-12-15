---
description: "The routes of Authentication & Authorization in EffSync's REST API, with their parameters and answers."
---

# Authentication &amp; Authorization

<!-- generated from docs/openapi.json by docs/scripts/gen-api.mjs: change the backend, then npm run openapi:export (backend) and npm run gen:api (docs) -->

The routes with the tag `auth`. [The overview](./) explains the sign-in and the errors all routes share.

## `POST /api/auth/register` {#post-api-auth-register}

Register an account (default role Student); it signs in once the e-mail is confirmed

**Sign-in:** none

**Body** (`application/json`, required): [`CreateUserDto`](#schema-createuserdto)

| Answer | Description |
|---|---|
| `202` | – |

## `POST /api/auth/verify-email` {#post-api-auth-verify-email}

Confirm the e-mail address with the mail's token

**Sign-in:** none

**Body** (`application/json`, required): [`VerifyEmailDto`](#schema-verifyemaildto)

| Answer | Description |
|---|---|
| `204` | – |
| `401` | Ungültiger oder abgelaufener Link |

## `POST /api/auth/login` {#post-api-auth-login}

Sign in with username or e-mail; returns the access token and sets the refresh cookie, or a 2FA challenge

**Sign-in:** none

**Body** (`application/json`, required): [`LoginDto`](#schema-logindto)

| Answer | Description |
|---|---|
| `201` | – |

## `POST /api/auth/refresh` {#post-api-auth-refresh}

Renew the access token with the refresh cookie (rotates the cookie)

**Sign-in:** the refresh cookie

| Answer | Description |
|---|---|
| `201` | – |
| `401` | Kein oder ungültiges Refresh-Cookie |
| `403` | Origin ist nicht FRONTEND_URL |

## `POST /api/auth/logout` {#post-api-auth-logout}

End the session of the refresh cookie

**Sign-in:** the refresh cookie

| Answer | Description |
|---|---|
| `204` | – |
| `403` | Origin ist nicht FRONTEND_URL |

## `GET /api/auth/google` {#get-api-auth-google}

Start the Google sign-in

**Sign-in:** none

| Answer | Description |
|---|---|
| `200` | – |

## `GET /api/auth/google/reset-password` {#get-api-auth-google-reset-password}

Start the Google sign-in to set a new password

**Sign-in:** none

| Answer | Description |
|---|---|
| `200` | – |

## `GET /api/auth/google/callback` {#get-api-auth-google-callback}

Google sign-in callback; sets the refresh cookie and redirects to the frontend

**Sign-in:** none

| Answer | Description |
|---|---|
| `200` | – |

## `POST /api/auth/forgot-password` {#post-api-auth-forgot-password}

Send a password-reset mail (same answer whether the account exists)

**Sign-in:** none

**Body** (`application/json`, required): [`ForgotPasswordDto`](#schema-forgotpassworddto)

| Answer | Description |
|---|---|
| `204` | – |

## `POST /api/auth/set-new-password` {#post-api-auth-set-new-password}

Set a new password with a reset token

**Sign-in:** bearer token

**Body** (`application/json`, required): [`NewPasswordDto`](#schema-newpassworddto)

| Answer | Description |
|---|---|
| `201` | – |
| `401` | Kein oder ungültiges Token |

## `POST /api/auth/change-password` {#post-api-auth-change-password}

Change the own password with the current one

400 for a wrong current password; ends all sessions, returns a new access token and sets a new refresh cookie for this one.

**Sign-in:** bearer token

**Body** (`application/json`, required): [`ChangePasswordDto`](#schema-changepassworddto)

| Answer | Description |
|---|---|
| `201` | – |
| `401` | Kein oder ungültiges Token |

## `GET /api/auth/profile` {#get-api-auth-profile}

The signed-in user's profile

**Sign-in:** bearer token

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |

## `GET /api/auth/2fa` {#get-api-auth-2fa}

Whether 2FA is on for the signed-in user

**Sign-in:** bearer token

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |

## `POST /api/auth/2fa/setup` {#post-api-auth-2fa-setup}

Start the setup: a new secret with its QR code

The secret stays inactive until POST /auth/2fa/enable confirms it with a code. 409 if 2FA is on.

**Sign-in:** bearer token

| Answer | Description |
|---|---|
| `201` | – |
| `401` | Kein oder ungültiges Token |

## `POST /api/auth/2fa/enable` {#post-api-auth-2fa-enable}

Turn 2FA on with a first code from the app

**Sign-in:** bearer token

**Body** (`application/json`, required): [`TwoFactorCodeDto`](#schema-twofactorcodedto)

| Answer | Description |
|---|---|
| `204` | – |
| `401` | Kein oder ungültiges Token |

## `POST /api/auth/2fa/disable` {#post-api-auth-2fa-disable}

Turn 2FA off with a code from the app

**Sign-in:** bearer token

**Body** (`application/json`, required): [`TwoFactorCodeDto`](#schema-twofactorcodedto)

| Answer | Description |
|---|---|
| `204` | – |
| `401` | Kein oder ungültiges Token |

## `POST /api/auth/2fa/verify` {#post-api-auth-2fa-verify}

The login's second step: the code for the access token and the refresh cookie

**Sign-in:** none

**Body** (`application/json`, required): [`VerifyTwoFactorDto`](#schema-verifytwofactordto)

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Falscher Code oder abgelaufene Anmeldung (UC-01b) |

## `GET /api/auth/sessions` {#get-api-auth-sessions}

The own active sessions: device, start, last use, and which one is this browser's

**Sign-in:** bearer token

| Answer | Description |
|---|---|
| `200` | – |
| `401` | Kein oder ungültiges Token |

## `DELETE /api/auth/sessions/{id}` {#delete-api-auth-sessions-id}

Sign one of the own sessions out; its refresh cookie stops working

**Sign-in:** bearer token

| Parameter | In | Type | Required | Description |
|---|---|---|---|---|
| `id` | path | string | yes | the session's id |

| Answer | Description |
|---|---|
| `204` | – |
| `401` | Kein oder ungültiges Token |
| `404` | Keine aktive eigene Sitzung mit dieser ID |

## Schemas

### `CreateUserDto` {#schema-createuserdto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `email` | string (email) | yes | – | The e-mail address; the account signs in once it is confirmed. |
| `password` | string | yes | min length 7, max length 32 | 7–32 characters. |
| `firstname` | string | yes | min length 3 | At least 3 characters. |
| `lastname` | string | yes | min length 3 | At least 3 characters. |
| `username` | string | yes | min length 7, max length 32 | 7–32 characters, unique; others see it in the app. |

### `VerifyEmailDto` {#schema-verifyemaildto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `token` | string | yes | – | The token from the confirmation mail's link. |

### `LoginDto` {#schema-logindto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `identifier` | string | yes | min length 3, max length 254 | The username or the e-mail address. |
| `password` | string | yes | max length 128 | The password. No length rules here, so no password another flow accepted is refused. |

### `ForgotPasswordDto` {#schema-forgotpassworddto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `email` | string (email) | yes | max length 255 | The account's address. The answer is the same whether an account has it or not. |

### `NewPasswordDto` {#schema-newpassworddto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `password` | string | yes | min length 7, max length 32 | The new password, 7–32 characters. |

### `ChangePasswordDto` {#schema-changepassworddto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `current_password` | string | yes | max length 128 | The password the account has now. |
| `new_password` | string | yes | min length 7, max length 32 | The new password, 7–32 characters, the same rules as on registration. |

### `TwoFactorCodeDto` {#schema-twofactorcodedto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `code` | string | yes | pattern `^\d&#123;6&#125;$` | The current 6-digit code of the authenticator app. |

### `VerifyTwoFactorDto` {#schema-verifytwofactordto}

| Field | Type | Required | Constraints | Description |
|---|---|---|---|---|
| `code` | string | yes | pattern `^\d&#123;6&#125;$` | The current 6-digit code of the authenticator app. |
| `challenge_token` | string | yes | – | The challenge token that POST /api/auth/login returned instead of a session. |
