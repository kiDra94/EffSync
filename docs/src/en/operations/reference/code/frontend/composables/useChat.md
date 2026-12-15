---
description: "composables/useChat in EffSync's frontend code: its exports and their doc comments."
---

# composables/useChat

## Functions

### useChat()

```ts
function useChat(): object;
```

The chat's socket and store together: connect with the access token, join
rooms, and send, edit and delete messages.

#### Returns

`object`

| Name | Type | Default value |
| ------ | ------ | ------ |
| `connect()` | () => `void` | - |
| `deleteMessage()` | (`messageId`) => `void` | - |
| `deleteRoom()` | (`roomId`) => `void` | - |
| `disconnect()` | () => `void` | `socketDisconnect` |
| `editMessage()` | (`messageId`, `newText`) => `void` | - |
| `isConnected` | `Ref`\<`boolean`, `boolean`\> | - |
| `joinRoom()` | (`roomId`) => `void` | - |
| `leaveRoom()` | (`roomId`) => `void` | - |
| `sendMessage()` | (`roomId`, `message`, `filePath`) => `Promise`\<`boolean`\> | - |
| `sendTyping()` | (`roomId`) => `void` | - |
