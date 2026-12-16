---
description: "shared/infrastructure/realtime/realtime.module in EffSync's backend code: its exports and their doc comments."
---

# shared/infrastructure/realtime/realtime.module

## Classes

### RealtimeModule

The realtime transport (M20). Global, so every context publishes through
RealtimePublisher and registers its channels; RealtimeAuthenticator comes
from identity-access (global).

#### Constructors

##### Constructor

```ts
new RealtimeModule(): RealtimeModule;
```

###### Returns

[`RealtimeModule`](#realtimemodule)
