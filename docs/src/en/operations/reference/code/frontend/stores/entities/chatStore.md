---
description: "stores/entities/chatStore in EffSync's frontend code: its exports and their doc comments."
---

# stores/entities/chatStore

## Variables

### useChatStore

```ts
const useChatStore: SetupStoreDefinition<"chat", {
  activeRoomId: Ref<null, null>;
  addIncomingMessage: (message) => void;
  applyRead: (__namedParameters) => void;
  closeRoom: () => void;
  createRoom: (roomData, memberIds) => Promise<any>;
  deleteMessageAction: (messageId) => Promise<void>;
  editMessageAction: (messageId, content) => Promise<void>;
  getRooms: () => Promise<void>;
  getUsers: () => Promise<any>;
  isLoadingMessages: Ref<boolean, boolean>;
  isLoadingRooms: Ref<boolean, boolean>;
  loadMessages: (roomId) => Promise<void>;
  messagesByRoom: Ref<{
   }, {
  }>;
  openClassChat: (classId) => Promise<any>;
  openDirect: (userId) => Promise<any>;
  openTaskChat: (taskId) => Promise<any>;
  readOpenRoom: () => void;
  removeMessageFromStore: (messageId) => void;
  removeRoomFromStore: (roomId) => void;
  rooms: Ref<never[], never[]>;
  selectRoom: (roomId) => Promise<void>;
  setUserTyping: (roomId, userId, username) => void;
  typingUsers: Ref<{
   }, {
  }>;
  unreadByRoom: Ref<{
   }, {
  }>;
  updateMessageInStore: (updatedMessage) => void;
}>;
```

The chat: the rooms with their unread counts, each room's messages, who is
typing, and how far the user has read.
