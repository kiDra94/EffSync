---
description: "api/authService in EffSync's frontend code: its exports and their doc comments."
---

# api/authService

## Variables

### authApi

```ts
const authApi: object;
```

The /auth and /users/me routes: sign-in and out, registration, the profile,
the password, the sessions and two-factor sign-in.

#### Type Declaration

| Name | Type |
| ------ | ------ |
| `changePassword()` | (`data`) => `Promise`\<`AxiosResponse`\<`any`, `any`, \{ \}, `any`\>\> |
| `deleteAvatar()` | () => `Promise`\<`AxiosResponse`\<`any`, `any`, \{ \}, `any`\>\> |
| `disableTwoFactor()` | (`code`) => `Promise`\<`AxiosResponse`\<`any`, \{ `code`: `any`; \}, \{ \}, `any`\>\> |
| `enableTwoFactor()` | (`code`) => `Promise`\<`AxiosResponse`\<`any`, \{ `code`: `any`; \}, \{ \}, `any`\>\> |
| `forgotPassword()` | (`email`) => `Promise`\<`AxiosResponse`\<`any`, \{ `email`: `any`; \}, \{ \}, `any`\>\> |
| `getTwoFactorStatus()` | () => `Promise`\<`AxiosResponse`\<`any`, `any`, \{ \}, `any`\>\> |
| `getUserProfile()` | () => `Promise`\<`AxiosResponse`\<`any`, `any`, \{ \}, `any`\>\> |
| `listSessions()` | () => `Promise`\<`AxiosResponse`\<`any`, `any`, \{ \}, `any`\>\> |
| `login()` | (`credentials`) => `Promise`\<`AxiosResponse`\<`any`, `any`, \{ \}, `any`\>\> |
| `logout()` | () => `Promise`\<`AxiosResponse`\<`any`, `any`, \{ \}, `any`\>\> |
| `register()` | (`userData`) => `Promise`\<`AxiosResponse`\<`any`, `any`, \{ \}, `any`\>\> |
| `revokeSession()` | (`id`) => `Promise`\<`AxiosResponse`\<`any`, `any`, \{ \}, `any`\>\> |
| `setNewPassword()` | (`password`) => `Promise`\<`AxiosResponse`\<`any`, \{ `password`: `any`; \}, \{ \}, `any`\>\> |
| `setupTwoFactor()` | () => `Promise`\<`AxiosResponse`\<`any`, `any`, \{ \}, `any`\>\> |
| `updateOwnProfile()` | (`changes`) => `Promise`\<`AxiosResponse`\<`any`, `any`, \{ \}, `any`\>\> |
| `uploadAvatar()` | (`file`) => `Promise`\<`AxiosResponse`\<`any`, `FormData`, \{ \}, `any`\>\> |
| `verifyEmail()` | (`token`) => `Promise`\<`AxiosResponse`\<`any`, \{ `token`: `any`; \}, \{ \}, `any`\>\> |
| `verifyTwoFactor()` | (`__namedParameters`) => `Promise`\<`AxiosResponse`\<`any`, \{ `challenge_token`: `any`; `code`: `any`; \}, \{ \}, `any`\>\> |
