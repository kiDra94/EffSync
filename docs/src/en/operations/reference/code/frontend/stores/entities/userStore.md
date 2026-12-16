---
description: "stores/entities/userStore in EffSync's frontend code: its exports and their doc comments."
---

# stores/entities/userStore

## Variables

### useUserStore

```ts
const useUserStore: SetupStoreDefinition<"user", {
  fetchAll: () => Promise<AxiosResponse<any, any, {
  }, any>>;
  fetchForSelection: () => Promise<AxiosResponse<any, any, {
  }, any>>;
  fetchMyPermissions: () => Promise<AxiosResponse<any, any, {
  }, any>>;
  fetchUser: (id) => Promise<AxiosResponse<any, any, {
  }, any>>;
}>;
```

Users for the task forms and the own permissions (M25, decision Q19):
the answers are the API's, unchanged.
