---
description: "contexts/identity-access/domain/system-configuration in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/domain/system-configuration

## Functions

### locksOutSuperuser()

```ts
function locksOutSuperuser(roleName, permissions): boolean;
```

The lock-out guard (M35 step 4): whether a role's new permissions would
take what the configuration needs away from the Superuser role. Flags
belong to the permission, so too few on one of them lock the Superuser out
whichever role is changed (decision I2).

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `roleName` | `string` \| `null` |
| `permissions` | `object`[] |

#### Returns

`boolean`
