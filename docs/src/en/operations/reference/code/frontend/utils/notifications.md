---
description: "utils/notifications in EffSync's frontend code: its exports and their doc comments."
---

# utils/notifications

## Functions

### notificationCategory()

```ts
function notificationCategory(type): "chat" | "tasks" | "deadlines" | "documents" | "other";
```

#147 FE16: the notifications grouped by the types the backend sends
(task_*, document_*, chat_message, mention, info). The list's filters and
the bell use the same groups, icons and targets.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `type` | `any` |

#### Returns

`"chat"` \| `"tasks"` \| `"deadlines"` \| `"documents"` \| `"other"`

***

### notificationIcon()

```ts
function notificationIcon(type): LucideIcon;
```

The icon of a notification's group.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `type` | `any` |

#### Returns

`LucideIcon`

***

### notificationRoute()

```ts
function notificationRoute(notification): 
  | {
  name: any;
}
  | null;
```

The page a notification is about; null when it is about none.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `notification` | `any` |

#### Returns

  \| \{
  `name`: `any`;
\}
  \| `null`

***

### notificationText()

```ts
function notificationText(notification, t): any;
```

The text to show: the server's (German, decision L3), or for a notice made
in the browser (a locked task) its message in the UI language.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `notification` | `any` |
| `t` | `any` |

#### Returns

`any`

***

### notificationTime()

```ts
function notificationTime(
   timestamp, 
   now, 
   language
): string;
```

"jetzt", "vor 5 Minuten", "vor 3 Stunden", then the date.

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `timestamp` | `any` |
| `now` | `any` |
| `language` | `any` |

#### Returns

`string`
