---
description: Aufgaben und Projekte ansehen, anlegen, bearbeiten, mit Teilaufgaben, Mitgliedern, Kommentaren und Vorlagen.
appRoutes: [TaskList, TaskDetail, TemplateLists]
---

# Aufgaben und Projekte

Eine **Aufgabe** hat einen Titel, eine Deadline, eine Priorität und einen Status. Hat sie **Teilaufgaben**, ist sie ein **Projekt**: ihr Fortschritt ergibt sich aus den Teilaufgaben.

Unter <Ui k="nav.tasks" /> siehst du die Projekte und Aufgaben deiner Klassen und deine privaten Aufgaben.

## Board und Liste

![Das Board](/screenshots/de/tasks-board.webp)

Oben rechts wechselst du zwischen <Ui k="tasks.board" /> und <Ui k="tasks.list" />.

- Im **Board** ist jede Spalte ein Status: <Ui k="status.todo" />, <Ui k="status.progress" />, <Ui k="status.review" />, <Ui k="status.hold" /> und <Ui k="status.done" />. Ziehe eine Karte in eine andere Spalte, um ihren Status zu ändern. Mit der Tastatur geht das über das Menü der Karte (<Ui k="board.moveTo" :p="{ status: '…' }" />).
- Die **Liste** zeigt dieselben Aufgaben als Tabelle, gut zum Sortieren.

![Die Liste](/screenshots/de/tasks-list.webp)

Eine Karte zeigt die Priorität, die Deadline (rot, wenn überfällig), die Teilaufgaben, den Fortschritt, die Zahl der Kommentare und Dateien und die Personen. <Ui k="board.private" /> heißt: Die Aufgabe hat nur dich.

::: info Erledigt erst bei 100 %
Nach <Ui k="status.done" /> kommt eine Aufgabe nur mit 100 % Fortschritt (<Ui k="board.needs100" />).
:::

### Filtern und sortieren

Über dem Board filterst du mit <Ui k="toolbar.search" />, <Ui k="toolbar.mine" />, <Ui k="toolbar.priority" />, <Ui k="toolbar.dueLabel" /> (zum Beispiel <Ui k="toolbar.due.overdue" /> oder <Ui k="toolbar.due.week" />) und <Ui k="toolbar.tags" />. Rechts wählst du die Sortierung, etwa <Ui k="toolbar.sort.date" /> oder <Ui k="toolbar.sort.priority" />.

## Eine Aufgabe anlegen

1. Klicke auf <Ui k="nav.newTask" /> (links oben oder im Board), oder auf **+** über einer Spalte, um die Aufgabe gleich mit diesem Status anzulegen.
2. Optional: Wähle bei <Ui k="template.label" /> eine [Vorlage](#vorlagen); das Formular füllt sich dann aus.
3. Gib einen <Ui k="form.title" /> ein (3 bis 100 Zeichen).
4. Wähle Priorität und Status. Ab der Priorität <Ui k="priority.high" /> braucht die Aufgabe eine <Ui k="form.description" /> mit mindestens 10 Zeichen.
5. Trag die <Ui k="form.deadline" /> mit Datum **und** Uhrzeit ein. Sie liegt in der Zukunft, höchstens 5 Jahre.
6. Optional: <Ui k="form.tagsHint" />, Teilaufgaben mit <Ui k="subtaskBuilder.add" />, <Ui k="form.members" /> und <Ui k="form.assignee" />: eine Person aus derselben Liste wie bei den Mitgliedern. Sie bekommt die Erinnerungen an die Frist; Karte und Details zeigen sie. Ändern dürfen das nur der Ersteller und die Verwaltung.
7. Klicke auf <Ui k="form.create" />.

![Eine neue Aufgabe](/screenshots/de/task-new.webp)

Sind Felder nicht in Ordnung, zeigt das Formular <Ui k="form.fixErrors" /> und markiert sie.

## Die Details einer Aufgabe

Ein Klick auf eine Karte öffnet rechts die Details. Oben springst du zu <Ui k="detail.overview" />, <Ui k="detail.subtasks" />, <Ui k="detail.submissions" /> und <Ui k="detail.comments" />.

![Die Details einer Aufgabe](/screenshots/de/task-detail.webp)

- <Ui k="detail.status" /> und <Ui k="toolbar.priority" /> änderst du direkt über die Auswahlfelder.
- <Ui k="board.chat" /> öffnet einen Chat mit allen, die an der Aufgabe beteiligt sind.
- Das Ketten-Symbol (<Ui k="detail.copyLink" />) kopiert die Adresse der Aufgabe, zum Beispiel für eine Nachricht.
- Das Menü mit den drei Punkten bietet <Ui k="board.edit" />, <Ui k="detail.saveTemplate" /> und <Ui k="board.delete" />, soweit du das darfst.

Die Adresse der Details kannst du als Lesezeichen speichern; sie öffnet genau diese Aufgabe.

## Teilaufgaben und Abschlussregel

Ein Projekt besteht aus Teilaufgaben. In den Details fügst du unter <Ui k="detail.subtasks" /> mit <Ui k="detail.addSubtask" /> weitere hinzu und hakst erledigte ab.

Ohne Regel erledigst du das Projekt selbst (<Ui k="detail.noRule" />). Mit <Ui k="detail.setRule" /> legst du fest, wann es als erledigt gilt:

| Verknüpfung | Bedeutung |
| --- | --- |
| <Ui k="rule.AND" /> | alle Teilaufgaben müssen erledigt sein |
| <Ui k="rule.OR" /> | mindestens eine muss erledigt sein |
| <Ui k="rule.XOR" /> | genau eine muss erledigt sein |
| <Ui k="rule.NOT" /> | die Teilaufgabe darf nicht erledigt sein |

Gruppen kannst du verschachteln. <Ui k="ruleBuilder.example" />

Mit <Ui k="ruleBuilder.auto" /> wechselt das Projekt von selbst auf <Ui k="status.done" />, sobald die Regel erfüllt ist.

## Mitglieder und Rechte

Unter <Ui k="detail.members" /> stehen alle, die an der Aufgabe arbeiten. Jedes Mitglied hat drei Rechte:

- <Ui k="members.flag.readHint" />
- <Ui k="members.flag.writeHint" />
- <Ui k="members.flag.executeHint" />

Wer die Aufgabe erstellt hat, darf alles. Mit <Ui k="members.add" /> holst du weitere Personen dazu; mit <kbd>Strg</kbd>/<kbd>Cmd</kbd> oder <kbd>Umschalt</kbd> wählst du mehrere aus.

| Wer | darf |
| --- | --- |
| Ersteller, Verwaltung | bearbeiten, Status ändern, Teilaufgaben planen, löschen |
| Mitglied mit <Ui k="members.flag.write" /> | bearbeiten und Status ändern |
| Mitglied, zugewiesene Person | Status ändern |

## Kommentare und Erwähnungen

Unter <Ui k="detail.comments" /> schreibst du Fragen und Hinweise. <Ui k="comments.hint" /> Mit `@benutzername` erwähnst du jemanden; diese Person bekommt eine eigene Benachrichtigung.

Darunter stehen die <Ui k="remarks.title" />: <Ui k="remarks.hint" />

## Gesperrte Aufgaben

Eine Aufgabe mit dem Hinweis <Ui k="board.locked" /> kann niemand bearbeiten oder verschieben. Das passiert:

- **automatisch**, wenn die Deadline vorbei ist und die Aufgabe nicht erledigt ist (<Ui k="lock.overdue" />). EffSync prüft das jede Stunde und benachrichtigt die zugewiesene Person.
- **nach einer Bewertung**: <Ui k="lock.graded" />
- **von Hand** durch die Person, die die Aufgabe erstellt hat.

Entsperren kann, wer die Aufgabe erstellt hat: in den Details auf <Ui k="lock.unlock" /> klicken, eine <Ui k="lock.newDeadline" /> setzen und <Ui k="lock.unlockSave" />.

## Bearbeiten und löschen

<Ui k="board.edit" /> öffnet dasselbe Formular wie beim Anlegen. <Ui k="board.delete" /> fragt nach: Du tippst zur Bestätigung den Titel der Aufgabe ein. <Ui k="deleteTask.warning" />

Löschen darf, wer die Aufgabe erstellt hat, und die Verwaltung. Gelöschte Aufgaben bleiben im [Audit-Log](./admin#audit-log) sichtbar.

## Vorlagen

Unter <Ui k="nav.templates" /> speicherst du wiederkehrende Aufgaben, zum Beispiel „Laborprotokoll“. <Ui k="templates.sub" />

![Die Vorlagen](/screenshots/de/templates.webp)

- <Ui k="templates.new" /> legt eine Vorlage mit Name und Beschreibung an.
- In den Details einer Aufgabe speichert <Ui k="detail.saveTemplate" /> sie als Vorlage.
- Beim Anlegen einer Aufgabe wählst du sie bei <Ui k="template.label" />.

<Ui k="templates.deleteText" />
