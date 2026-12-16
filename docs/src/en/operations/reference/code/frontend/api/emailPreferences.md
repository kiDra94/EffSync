---
description: "api/emailPreferences in EffSync's frontend code: its exports and their doc comments."
---

# api/emailPreferences

## Variables

### emailPreferencesService

```ts
const emailPreferencesService: object;
```

The user's e-mail preferences: read and change them.

#### Type Declaration

| Name | Type | Description |
| ------ | ------ | ------ |
| `getPreferences()` | () => `Promise`\<`any`\> | Returns the current user's e-mail preferences |
| `updatePreferences()` | (`preferences`) => `Promise`\<`any`\> | Updates the e-mail preferences |
