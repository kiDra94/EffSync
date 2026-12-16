---
description: Typische Abläufe Schritt für Schritt, für Schülerinnen und Schüler, Lehrkräfte und die Verwaltung.
appRoutes: []
---

# Abläufe nach Rolle

## Schülerinnen und Schüler

### Eine Aufgabe abgeben

1. <Ui k="nav.dashboard" /> → <Ui k="dashboard.dueSoon" />: Welche Aufgabe ist als Nächstes dran?
2. Die Aufgabe öffnen, die Beschreibung lesen. Unklar? Unter <Ui k="detail.comments" /> fragen, mit `@benutzername` der Lehrkraft.
3. Den Status auf <Ui k="status.progress" /> setzen, damit alle sehen, dass du dran bist.
4. Fertig? In den Details unter <Ui k="detail.submissions" /> → <Ui k="detail.upload" />.
5. Den Status auf <Ui k="status.review" /> setzen.
6. Sobald die Lehrkraft bewertet hat, kommt eine Benachrichtigung; die Note steht unter <Ui k="nav.grades" />.

Details: [Abgaben und Bewertungen](./submissions).

### Eine Gruppenarbeit organisieren

1. <Ui k="nav.newTask" />: das Projekt mit Titel, Deadline und Teilaufgaben anlegen, eine pro Arbeitspaket.
2. Bei <Ui k="form.members" /> die Gruppe hinzufügen.
3. Mit <Ui k="board.chat" /> den Chat der Gruppe öffnen und absprechen, wer welche Teilaufgabe übernimmt.
4. Wer fertig ist, hakt seine Teilaufgabe ab. Der Fortschritt des Projekts wächst mit.

Details: [Teilaufgaben und Abschlussregel](./tasks#teilaufgaben-und-abschlussregel).

### Den Überblick behalten

- Der [Kalender](./calendar) mit <Ui k="calendar.showLessons" /> zeigt Deadlines und Stunden zusammen.
- Unter [E-Mail-Benachrichtigungen](./profile#e-mail-benachrichtigungen) die <Ui k="email.digest" /> einschalten: einmal am Tag oder pro Woche alles Ungelesene per Mail.

## Lehrkräfte

### Eine Aufgabe für die Klasse stellen

1. <Ui k="nav.newTask" />: Titel, Beschreibung, Deadline mit Uhrzeit, Priorität.
2. Bei <Ui k="form.members" /> die Schülerinnen und Schüler hinzufügen.
3. <Ui k="form.create" />. Alle Mitglieder bekommen eine Benachrichtigung.
4. Kommt so eine Aufgabe öfter? In den Details → <Ui k="detail.saveTemplate" />. Beim nächsten Mal wählst du sie bei <Ui k="template.label" />.

### Abgaben bewerten

1. Die <Ui k="nav.dashboard" /> zeigt: <Ui k="dashboard.toGrade" :p="{ n: 2 }" />.
2. <Ui k="nav.documents" /> → Filter <Ui k="documents.filter.grade" />: <Ui k="documents.filter.open" />.
3. Die Abgabe öffnen, lesen.
4. Mit dem Hut-Symbol bewerten: Note oder Punkte und Feedback.
5. Die Aufgabe ist danach für die Schülerin oder den Schüler gesperrt. Soll nachgebessert werden: neue Deadline setzen (siehe [Gesperrte Aufgaben](./tasks#gesperrte-aufgaben)).

Interne Notizen zur Bewertung, die die Schülerin oder der Schüler nicht als Benachrichtigung bekommt, gehören in die <Ui k="remarks.title" /> unter den Kommentaren.

### Mit der Klasse kommunizieren

- <Ui k="nav.classes" /> → die Klasse → <Ui k="classes.chat" /> für alle.
- <Ui k="nav.chat" /> → <Ui k="chat.new" /> → <Ui k="chat.newDirect" /> für eine Person.
- <Ui k="board.chat" /> in einer Aufgabe für alle, die daran arbeiten.

## Verwaltung

### Ein neues Schuljahr einrichten

1. Unter <Ui k="nav.departments" />, <Ui k="nav.subjects" /> und <Ui k="nav.rooms" /> Fehlendes ergänzen.
2. Unter <Ui k="nav.schedules" /> einen <Ui k="schedules.newTitle" /> mit dem Zeitraum anlegen und die Stunden eintragen.
3. Unter <Ui k="nav.classes" /> die Klassen anlegen oder ändern: Abteilung, Klassenvorstand, Stundenplan.
4. Neue Lehrkräfte: Konto unter <Ui k="nav.users" /> anlegen, Rolle <Ui k="role.teacher" /> zuweisen.
5. Schülerinnen und Schüler registrieren sich selbst oder bekommen ein Konto; danach in ihre Klasse setzen.

Details: [Verwaltung](./admin).

### Jemand kommt nicht mehr ins Konto

| Problem | Lösung |
| --- | --- |
| Passwort vergessen | Die Person nutzt [Passwort vergessen](./sign-in#passwort-vergessen). |
| Bestätigungs-Mail fehlt | Anmelden versuchen: EffSync schickt den Link noch einmal. |
| Handy mit 2FA verloren | 2FA zurücksetzen lassen ([Verwaltung](./admin#zwei-faktor-authentifizierung-zurucksetzen)). |
| <Ui k="auth.error.accountLocked" /> | 15 Minuten warten ([mehr](./troubleshooting#zu-viele-versuche)). |
| <Ui k="auth.error.tooMany" /> | Eine Minute warten ([mehr](./troubleshooting#zu-viele-versuche)). |
| Konto soll weg | <Ui k="admin.deleteAccount" />; geteilte Inhalte bleiben erhalten. |
