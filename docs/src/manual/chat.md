---
description: Direktnachrichten, Gruppen, der Klassenchat und der Chat zu einer Aufgabe.
appRoutes: [Chat]
---

# Chat

![Der Chat](/screenshots/de/chat.webp)

Links stehen deine Chats, getrennt in <Ui k="chat.groups" /> und <Ui k="chat.directs" />, rechts die Nachrichten des gewählten Chats. Eine blaue Zahl zeigt ungelesene Nachrichten. Neue Nachrichten kommen sofort, ohne dass du die Seite neu lädst.

## Arten von Chats

| Art | entsteht | Mitglieder |
| --- | --- | --- |
| <Ui k="chat.kind.direct" /> | über <Ui k="chat.new" /> → <Ui k="chat.newDirect" /> | du und eine Person |
| <Ui k="chat.kind.group" /> | über <Ui k="chat.new" /> → <Ui k="chat.newGroup" /> | wen du auswählst |
| <Ui k="chat.kind.class" /> | bei der Klasse mit <Ui k="classes.chat" /> | die Klasse und ihre Lehrkräfte |
| <Ui k="chat.kind.task" /> | in den Details einer Aufgabe mit <Ui k="board.chat" /> | alle, die an der Aufgabe beteiligt sind |

Ein Aufgaben-Chat hat oben den Link <Ui k="chat.toTask" />.

## Eine Unterhaltung beginnen

- **Direktnachricht:** <Ui k="chat.new" /> → <Ui k="chat.newDirect" />, dann bei <Ui k="chat.findPerson" /> den Namen tippen und die Person wählen. Gibt es den Chat schon, öffnet EffSync ihn.
- **Gruppe:** <Ui k="chat.new" /> → <Ui k="chat.newGroup" />, einen <Ui k="chat.groupName" /> eingeben, Mitglieder auswählen und <Ui k="chat.createGroup" />.

Mit <Ui k="chat.search" /> findest du einen Chat über seinen Namen.

## Schreiben

- <kbd>Enter</kbd> sendet, <kbd>Umschalt</kbd>+<kbd>Enter</kbd> beginnt eine neue Zeile.
- Die Büroklammer (<Ui k="chat.attach" />) schickt eine Datei. Sie wird wie ein Dokument gespeichert, mit denselben Grenzen (25 MB, die erlaubten Formate unter [Dokumente](./documents#hochladen)).
- Schreibt jemand gerade, steht das unter den Nachrichten.
- <Ui k="chat.seen" /> unter deiner letzten Nachricht heißt: Die anderen haben sie gesehen.

Fährst du mit der Maus über eine eigene Nachricht, kannst du sie bearbeiten (Stift) oder löschen (Papierkorb). Dateien kannst du nur löschen.

## Einen Chat löschen

Wer einen Chat erstellt hat, kann ihn über das Menü oben rechts mit <Ui k="chat.deleteRoom" /> löschen. <Ui k="chat.deleteRoomText" :p="{ name: '…' }" />
