---
description: "contexts/identity-access/infrastructure/bootstrap/base-data in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/infrastructure/bootstrap/base-data

## Functions

### bootstrapBaseData()

```ts
function bootstrapBaseData(db, superuser): Promise<BootstrapReport>;
```

The base data a production database needs (#173, DOCKER_GOALS.md D4), run
on every start of the backend container after the migrations:
- the permissions of PERMISSIONS that are missing
- the roles that are missing, each new one with its default permissions;
  a role that exists keeps the permissions the Superuser gave it
- the first Superuser from INITIAL_SUPERUSER_*, while nobody has that role
It never deletes or changes a row, so a second run does nothing.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `db` | `PrismaClient` |
| `superuser` | [`InitialSuperuser`](initial-superuser.md#initialsuperuser) \| `null` |

#### Returns

`Promise`\<`BootstrapReport`\>
