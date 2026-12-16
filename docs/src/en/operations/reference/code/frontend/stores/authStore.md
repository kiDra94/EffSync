---
description: "stores/authStore in EffSync's frontend code: its exports and their doc comments."
---

# stores/authStore

## Variables

### useAuthStore

```ts
const useAuthStore: SetupStoreDefinition<"auth", {
  changePassword: (currentPassword, newPassword) => Promise<void>;
  completeTwoFactorLogin: (challengeToken, code) => Promise<any>;
  deleteAvatar: () => Promise<void>;
  disableTwoFactor: (code) => Promise<AxiosResponse<any, {
     code: any;
   }, {
  }, any>>;
  enableTwoFactor: (code) => Promise<AxiosResponse<any, {
     code: any;
   }, {
  }, any>>;
  getTwoFactorStatus: () => Promise<any>;
  isAdmin: ComputedRef<boolean>;
  isAuthenticated: ComputedRef<boolean>;
  keepTwoFactorChallenge: (challenge) => void;
  listSessions: () => Promise<any>;
  loadProfilePicture: () => Promise<void>;
  loadUser: () => Promise<void>;
  login: (credentials) => Promise<any>;
  logout: () => Promise<void>;
  profilePicture: Ref<null, null>;
  register: (userData) => Promise<any>;
  requestPasswordReset: (email) => Promise<AxiosResponse<any, {
     email: any;
   }, {
  }, any>>;
  restoreSession: () => any;
  revokeSession: (id) => Promise<AxiosResponse<any, any, {
  }, any>>;
  setNewPassword: (password) => Promise<AxiosResponse<any, {
     password: any;
   }, {
  }, any>>;
  setupTwoFactor: () => Promise<any>;
  takeTwoFactorChallenge: () => any;
  token: Ref<null, null>;
  updateOwnProfile: (changes) => Promise<null>;
  uploadAvatar: (file) => Promise<void>;
  userDetails: Ref<null, null>;
  useResetToken: (resetToken) => void;
  userId: Ref<null, null>;
  userRole: Ref<null, null>;
  verifyEmail: (token) => Promise<void>;
}>;
```

The session: the access token in memory, the signed-in user and their role,
sign-in with two-factor, restoring the session from the refresh cookie, sign-
out, and the own profile and picture.
