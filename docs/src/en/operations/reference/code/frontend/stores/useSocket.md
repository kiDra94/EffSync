---
description: "stores/useSocket in EffSync's frontend code: its exports and their doc comments."
---

# stores/useSocket

## Functions

### useSocket()

```ts
function useSocket(): object;
```

The one WebSocket connection of the page, shared by all components: connect,
disconnect, listen and send.

#### Returns

| Name | Type |
| ------ | ------ |
| `connect()` | (`token`) => `void` |
| `disconnect()` | () => `void` |
| `isConnected` | `Ref`\<`boolean`, `boolean`\> |
| `socket` | `Ref`\<`null`, `null`\> |
| `socket_emit()` | (`event`, `data`) => `void` |
| `socket_emit_ack()` | (`event`, `data`, `timeout`) => `Promise`\<`any`\> |
| `socket_off()` | (`event`, `callback`) => `void` |
| `socket_on()` | (`event`, `callback`) => `void` |
