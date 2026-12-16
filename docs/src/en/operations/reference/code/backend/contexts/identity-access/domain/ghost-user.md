---
description: "contexts/identity-access/domain/ghost-user in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/domain/ghost-user

## Variables

### GHOST\_USER

```ts
const GHOST_USER: object;
```

The ghost user's row, as the seed and the migration create it.

#### Type Declaration

| Name | Type | Default value |
| ------ | ------ | ------ |
| <a id="property-email"></a> `email` | `"ghost@effsync.invalid"` | `"ghost@effsync.invalid"` |
| <a id="property-firstname"></a> `firstname` | `"Gelöschter"` | `"Gelöschter"` |
| <a id="property-lastname"></a> `lastname` | `"Nutzer"` | `"Nutzer"` |
| <a id="property-user-id"></a> `user_id` | `0` | `GHOST_USER_ID` |
| <a id="property-username"></a> `username` | `"geloeschter-nutzer"` | `"geloeschter-nutzer"` |

***

### GHOST\_USER\_ID

```ts
const GHOST_USER_ID: 0 = 0;
```

The ghost user (T10, 03_…:295-299): deleted accounts' shared content is
reassigned to it, so chat histories and tasks stay intact. user_id 0 is
below PostgreSQL's autoincrement start, so the seed (and a data migration
for existing databases) creates it explicitly. It has no password and no
Google id, so nobody can sign in as it.
