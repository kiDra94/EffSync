---
description: "stores/entities/taskMemberStore in EffSync's frontend code: its exports and their doc comments."
---

# stores/entities/taskMemberStore

## Variables

### useTaskMemberStore

```ts
const useTaskMemberStore: SetupStoreDefinition<"taskMember", {
  addMember: (taskId, data) => Promise<AxiosResponse<any, any, {
  }, any>>;
  checkPermission: (taskId) => Promise<AxiosResponse<any, any, {
  }, any>>;
  fetchMembers: (taskId) => Promise<AxiosResponse<any, any, {
  }, any>>;
  removeMember: (taskId, userId) => Promise<AxiosResponse<any, any, {
  }, any>>;
  setMemberFlags: (taskId, userId, flags) => Promise<AxiosResponse<any, {
     flags: any;
   }, {
  }, any>>;
}>;
```

The members of a task (M25, decision Q19): the answers are the API's.
