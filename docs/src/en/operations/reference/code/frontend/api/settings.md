---
description: "api/settings in EffSync's frontend code: its exports and their doc comments."
---

# api/settings

## Variables

### settingsApi

```ts
const settingsApi: object;
```

The signed-in user's settings: the theme, the language and the calendar's
(T68, decision Q8f, M25).

#### Type Declaration

| Name | Type |
| ------ | ------ |
| `getSettings()` | () => `Promise`\<`AxiosResponse`\<`any`, `any`, \{ \}, `any`\>\> |
| `updateSettings()` | (`changes`) => `Promise`\<`AxiosResponse`\<`any`, `any`, \{ \}, `any`\>\> |
