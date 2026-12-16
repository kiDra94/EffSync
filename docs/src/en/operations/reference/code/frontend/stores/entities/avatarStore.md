---
description: "stores/entities/avatarStore in EffSync's frontend code: its exports and their doc comments."
---

# stores/entities/avatarStore

## Variables

### useAvatarStore

```ts
const useAvatarStore: SetupStoreDefinition<"avatar", {
  imageUrl: (path) => any;
  reset: () => void;
}>;
```

The profile pictures (T47, decision Q8c, M27). They need the token (review
M27), so an \<img\> can't load them itself: each is loaded once through the
API client and shown as an object URL. The path carries the change time,
so a new picture is a new entry.
