---
description: Direct messages, groups, the class chat and a task's chat.
appRoutes: [Chat]
---

# Chat

![The chat](/screenshots/en/chat.webp)

On the left are your chats, split into <Ui k="chat.groups" /> and <Ui k="chat.directs" />; on the right the messages of the chosen chat. A blue number shows unread messages. New messages arrive at once, without reloading the page.

## Kinds of chat

| Kind | is created | members |
| --- | --- | --- |
| <Ui k="chat.kind.direct" /> | with <Ui k="chat.new" /> → <Ui k="chat.newDirect" /> | you and one person |
| <Ui k="chat.kind.group" /> | with <Ui k="chat.new" /> → <Ui k="chat.newGroup" /> | whoever you pick |
| <Ui k="chat.kind.class" /> | at the class with <Ui k="classes.chat" /> | the class and its teachers |
| <Ui k="chat.kind.task" /> | in a task's details with <Ui k="board.chat" /> | everyone on the task |

A task's chat has the link <Ui k="chat.toTask" /> at the top.

## Starting a conversation

- **Direct message:** <Ui k="chat.new" /> → <Ui k="chat.newDirect" />, then type the name at <Ui k="chat.findPerson" /> and pick the person. If the chat exists already, EffSync opens it.
- **Group:** <Ui k="chat.new" /> → <Ui k="chat.newGroup" />, enter a <Ui k="chat.groupName" />, pick members and <Ui k="chat.createGroup" />.

<Ui k="chat.search" /> finds a chat by its name.

## Writing

- <kbd>Enter</kbd> sends, <kbd>Shift</kbd>+<kbd>Enter</kbd> starts a new line.
- The paper clip (<Ui k="chat.attach" />) sends a file. It is stored like a document, with the same limits (25 MB, the allowed formats under [Documents](./documents#uploading)).
- When someone is typing, it shows below the messages.
- <Ui k="chat.seen" /> below your last message means the others have seen it.

Hover over a message of your own to edit it (pencil) or delete it (bin). Files can only be deleted.

## Deleting a chat

Whoever created a chat can delete it with <Ui k="chat.deleteRoom" /> in the menu at the top right. <Ui k="chat.deleteRoomText" :p="{ name: '…' }" />
