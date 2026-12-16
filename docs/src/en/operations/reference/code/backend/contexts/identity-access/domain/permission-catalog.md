---
description: "contexts/identity-access/domain/permission-catalog in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/domain/permission-catalog

## Variables

### PERMISSIONS

```ts
const PERMISSIONS: readonly object[];
```

The permissions EffSync knows, as stored in the `permissions` table. The
dev seed and the production bootstrap (#173) both write this list; which
role gets which by default is in role-permissions.ts.

Flags: READ 4, WRITE 2, EXECUTE 1.
