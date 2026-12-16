---
description: Klassen ansehen, ihre Schülerinnen, Schüler und Lehrkräfte pflegen, und Klassen anlegen.
appRoutes: [ClassList, ClassDetail]
---

# Klassen

<Ui k="nav.classes" /> gibt es für Lehrkräfte und die Verwaltung. Beide sehen alle Klassen der Schule.

## Eine Klasse

Ein Klick auf eine Klasse öffnet sie. Oben stehen ihr Name, der <Ui k="classes.head" /> und der Knopf <Ui k="classes.chat" />, darunter vier Reiter:

- <Ui k="classes.tab.overview" />: <Ui k="classes.department" />, <Ui k="classes.head" />, Zahl der Schülerinnen und Schüler.
- <Ui k="classes.tab.students" :p="{ n: '…' }" />: alle Schülerinnen und Schüler der Klasse.
- <Ui k="classes.tab.teachers" :p="{ n: '…' }" />: die <Ui k="classes.teachers" />.
- <Ui k="classes.tab.schedule" />: der Stundenplan der Klasse mit seiner Gültigkeit.

![Eine Klasse](/screenshots/de/class-detail.webp)

<Ui k="classes.chat" /> öffnet den Chat der Klasse; beim ersten Mal legt EffSync ihn an. Siehe [Chat](./chat).

## Schülerinnen, Schüler und Lehrkräfte zuordnen

Wer die Klasse leitet, in ihr unterrichtet oder zur Verwaltung gehört, sieht bei den Reitern <Ui k="classes.students" /> und Lehrkräfte den Knopf <Ui k="classes.editMembers" />:

1. <Ui k="classes.editMembers" /> klicken.
2. Personen auswählen oder abwählen. Steht bei einer Person <Ui k="classes.changesClass" />, ist sie gerade in einer anderen Klasse und wechselt mit dem Speichern hierher. Das darf nur die Verwaltung.
3. Speichern.

Eine Schülerin oder ein Schüler ist immer in höchstens einer Klasse.

## Klassen anlegen (Verwaltung)

Die Verwaltung legt unter <Ui k="nav.classes" /> mit <Ui k="classes.newTitle" /> eine Klasse an: <Ui k="classes.name" /> (<Ui k="classes.nameHint" />), <Ui k="classes.department" />, <Ui k="classes.head" /> und Stundenplan. Über die Karte einer Klasse wird sie bearbeitet oder gelöscht. <Ui k="classes.deleteText" />

Abteilungen und Stundenpläne gibt es vorher unter [Verwaltung](./admin#facher-raume-und-abteilungen) und [Stundenpläne](./calendar#stundenplane-pflegen-verwaltung).
