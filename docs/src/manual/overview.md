---
description: Die Übersicht, die Navigation, die Suche und die Benachrichtigungen.
appRoutes: [Dashboard]
---

# Übersicht und Navigation

## Der Bildschirm

![Die Übersicht einer Lehrkraft](/screenshots/de/dashboard-teacher.webp)

- **Links** die Navigation: oben <Ui k="nav.newTask" />, darunter die Bereiche. Welche du siehst, hängt von deiner Rolle ab (siehe unten). Die Zahl neben <Ui k="nav.tasks" /> sind deine offenen Aufgaben.
- **Oben** die Suche, der Schalter für das helle oder dunkle Design, die Glocke mit den <Ui k="notifications.title" />, das Fragezeichen für die <Ui k="help.link" /> (dieses Handbuch, auf der Seite zum aktuellen Bildschirm) und dein Kürzel mit dem Kontomenü.
- **In der Mitte** der Bereich, den du gerade offen hast.

Auf dem Handy ist die Navigation unten am Bildschirm; was dort keinen Platz hat, findest du unter <Ui k="nav.more" />.

### Welche Bereiche du siehst

| Bereich | Schülerinnen und Schüler | Lehrkräfte | Verwaltung |
| --- | :-: | :-: | :-: |
| <Ui k="nav.dashboard" />, <Ui k="nav.tasks" />, <Ui k="nav.calendar" />, <Ui k="nav.chat" />, <Ui k="nav.documents" />, <Ui k="nav.notes" />, <Ui k="nav.templates" /> | ✓ | ✓ | ✓ |
| <Ui k="nav.schedules" /> | ✓ | ✓ | ✓ |
| <Ui k="nav.grades" /> | ✓ | | |
| <Ui k="nav.classes" /> | | ✓ | ✓ |
| <Ui k="nav.users" />, <Ui k="nav.audit" />, <Ui k="nav.subjects" />, <Ui k="nav.rooms" />, <Ui k="nav.departments" /> | | | ✓ |

## Die Übersicht

Die <Ui k="nav.dashboard" /> begrüßt dich und fasst deinen Tag zusammen:

- **Kennzahlen** ganz oben, zum Beispiel <Ui k="dashboard.kpi.openTasks" />. Als Lehrkraft siehst du daneben, wie viele Abgaben auf deine Bewertung warten.
- <Ui k="dashboard.dueSoon" />: die nächsten Deadlines. Rot heißt überfällig.
- <Ui k="dashboard.projects" />: Projekte mit ihrem Fortschritt.
- <Ui k="dashboard.today" />: deine Unterrichtsstunden von heute aus dem Stundenplan.
- <Ui k="dashboard.statusTitle" />: wie viele Aufgaben in welchem Status sind. Überfällige zählen nur unter <Ui k="dashboard.overdue" />.
- <Ui k="dashboard.trends" />: erstellte und erledigte Aufgaben pro Woche oder Monat.
- <Ui k="dashboard.quickNote" /> (ganz oben rechts): ein Gedanke, der sofort in deinen [Notizen](./documents#notizen) landet. Darunter stehen deine vier <Ui k="dashboard.recentNotes" />; ein Klick öffnet die Notiz, <Ui k="dashboard.allNotes" /> oder ein Klick auf die Überschrift führt zur ganzen Liste.

![Die Übersicht einer Schülerin](/screenshots/de/dashboard-student.webp)

## Suchen

Klicke oben auf das Suchfeld oder drücke die Taste <kbd>/</kbd>. EffSync sucht in Aufgaben, Projekten, Personen, Notizen und Vorlagen. Mit den Pfeiltasten wählst du einen Treffer, mit <kbd>Enter</kbd> öffnest du ihn.

## Benachrichtigungen

Die Glocke zeigt eine Zahl, wenn es Neues gibt: eine neue Aufgabe, eine nahe Deadline, ein Kommentar, eine Erwähnung, eine Bewertung oder eine Chatnachricht. Ein Klick öffnet die letzten Hinweise; <Ui k="notifications.markAll" /> markiert sie alle als gelesen. <Ui k="notifications.all" /> führt zur ganzen Liste in deinem Profil.

![Die Benachrichtigungen im Profil](/screenshots/de/profile-notifications.webp)

In der Liste filterst du nach <Ui k="notifications.filter.unread" />, <Ui k="notifications.filter.tasks" />, <Ui k="notifications.filter.deadlines" />, <Ui k="notifications.filter.documents" /> oder <Ui k="notifications.filter.chat" />, und du kannst einzelne oder mehrere Hinweise löschen.

Welche Hinweise zusätzlich per E-Mail kommen, stellst du im Profil unter [E-Mail](./profile#e-mail-benachrichtigungen) ein.

## Das Kontomenü

Ein Klick auf dein Kürzel oben rechts öffnet:

- <Ui k="account.profile" />: deine Daten, Passwort, Zwei-Faktor, Geräte und E-Mails ([Profil und Einstellungen](./profile)),
- <Ui k="account.settings" />: Design und Kalender,
- <Ui k="account.permissions" />: deine Rollen und Rechte,
- die <Ui k="language.label" /> (<Ui k="language.de" /> oder <Ui k="language.en" />),
- <Ui k="account.logout" />.
