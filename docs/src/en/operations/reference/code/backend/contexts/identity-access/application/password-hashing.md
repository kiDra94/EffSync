---
description: "contexts/identity-access/application/password-hashing in EffSync's backend code: its exports and their doc comments."
---

# contexts/identity-access/application/password-hashing

## Variables

### BCRYPT\_COST

```ts
const BCRYPT_COST: 12 = 12;
```

bcrypt cost factor (T50, NFA-04). Existing hashes with a lower cost stay valid.
