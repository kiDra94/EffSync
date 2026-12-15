---
description: Deadlines im Kalender sehen und verschieben, und die Stundenpläne der Schule.
appRoutes: [Calendar, Schedules]
---

# Kalender und Stundenplan

## Der Kalender

Der <Ui k="nav.calendar" /> zeigt jede Aufgabe an ihrem Fälligkeitstag, in der Farbe ihrer Priorität.

![Der Kalender in der Monatsansicht](/screenshots/de/calendar.webp)

- Oben rechts wählst du die Ansicht: <Ui k="calendar.view.day" />, <Ui k="calendar.view.week" />, <Ui k="calendar.view.month" /> oder <Ui k="calendar.view.year" />.
- <Ui k="calendar.today" /> springt zum heutigen Tag, die Pfeile blättern zurück und weiter.
- <Ui k="calendar.showLessons" /> legt deine Unterrichtsstunden aus dem Stundenplan dazu.
- Ein Häkchen heißt erledigt, ein Warndreieck überfällig.

Ein Klick auf eine Aufgabe öffnet ihre Details. Haben an einem Tag nicht alle Aufgaben Platz, öffnet <Ui k="calendar.more" :p="{ n: 2 }" /> die Tagesansicht.

### Aufgaben verschieben

<Ui k="calendar.dragHint" />: Die Deadline wandert auf den neuen Tag, die Uhrzeit bleibt. Das geht nur bei Aufgaben, die du bearbeiten darfst und die nicht gesperrt sind. Sonst zeigt EffSync zum Beispiel <Ui k="calendar.moveForbidden" />

### Einstellungen für den Kalender

Unter <Ui k="account.settings" /> (Kontomenü) stellst du ein:

- <Ui k="settings.calendar.hideCompleted" />: <Ui k="settings.calendar.hideCompletedHint" />
- <Ui k="settings.calendar.onlyMine" />: <Ui k="settings.calendar.onlyMineHint" />
- <Ui k="settings.calendar.showLessons" />: ob die Stunden beim Öffnen gleich zu sehen sind.
- <Ui k="settings.calendar.dayStart" />: <Ui k="settings.calendar.dayStartHint" />

Die Einstellungen gelten auf allen deinen Geräten.

## Stundenpläne

Unter <Ui k="nav.schedules" /> stehen die Stundenpläne der Schule, jeder mit seinem Zeitraum und der Zahl der Klassen. <Ui k="schedules.current" /> markiert den Plan, der heute gilt.

![Die Stundenpläne](/screenshots/de/schedules.webp)

Ein Klick öffnet den Plan als Wochenraster: für jeden Wochentag die Stunden mit Fach, Raum und Lehrkraft.

Deine eigenen Stunden von heute siehst du auch auf der [Übersicht](./overview#die-ubersicht) unter <Ui k="dashboard.today" />.

### Stundenpläne pflegen (Verwaltung)

Die Verwaltung legt Stundenpläne an, ändert und löscht sie:

1. <Ui k="schedules.newTitle" />: <Ui k="schedules.name" /> (<Ui k="schedules.nameHint" />), <Ui k="schedules.from" /> und <Ui k="schedules.to" />.
2. Den Plan öffnen und auf <Ui k="lessons.editMode" /> klicken.
3. Mit <Ui k="lessons.add" /> eine Stunde eintragen: <Ui k="lessons.weekday" />, <Ui k="lessons.number" />, <Ui k="lessons.start" />, <Ui k="lessons.end" />, <Ui k="lessons.subject" />, <Ui k="lessons.room" /> und <Ui k="lessons.teacher" />.
4. Mit <Ui k="lessons.done" /> den Bearbeiten-Modus verlassen.

Überschneidet sich eine Stunde mit einer anderen am selben Tag im selben Plan, sagt EffSync das gleich im Formular. Den Plan einer Klasse ordnest du bei der [Klasse](./classes#klassen-anlegen-verwaltung) zu. Fächer und Räume kommen aus der [Verwaltung](./admin#facher-raume-und-abteilungen).

<Ui k="schedules.deleteText" />
