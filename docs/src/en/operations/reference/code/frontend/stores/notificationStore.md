---
description: "stores/notificationStore in EffSync's frontend code: its exports and their doc comments."
---

# stores/notificationStore

## Variables

### useNotificationStore

```ts
const useNotificationStore: SetupStoreDefinition<"notification", {
  actionError: Ref<string, string>;
  activeToasts: Ref<never[], never[]>;
  addToast: (notification) => void;
  deleteNotification: (notificationId) => Promise<void>;
  deleteNotifications: (ids) => Promise<void>;
  destroySocketListeners: () => void;
  fetchNotifications: () => Promise<void>;
  hasMore: ComputedRef<boolean>;
  initSocketListeners: () => void;
  isLoading: Ref<boolean, boolean>;
  loadMore: () => Promise<void>;
  markAllAsRead: () => Promise<void>;
  markAsRead: (notificationId) => Promise<void>;
  notifications: Ref<never[], never[]>;
  removeToast: (toastId) => void;
  sortedNotifications: ComputedRef<never[]>;
  unreadCount: ComputedRef<number>;
  unreadNotifications: ComputedRef<never[]>;
}>;
```

The bell: the user's notifications page by page, the unread count, marking
read and deleting, live updates over the socket, and the toasts.
