---
description: "stores/entities/auditLogStore in EffSync's frontend code: its exports and their doc comments."
---

# stores/entities/auditLogStore

## Variables

### useAuditLogStore

```ts
const useAuditLogStore: SetupStoreDefinition<"auditLog", {
  entries: Ref<never[], never[]>;
  error: Ref<string, string>;
  load: (__namedParameters) => Promise<void>;
  loading: Ref<boolean, boolean>;
  meta: Ref<{
     limit: number;
     page: number;
     total: number;
     totalPages: number;
   }, 
     | {
     limit: number;
     page: number;
     total: number;
     totalPages: number;
   }
     | {
     limit: number;
     page: number;
     total: number;
     totalPages: number;
  }>;
}>;
```

The admin's view of the activity log (T33, UC-32, M27).
