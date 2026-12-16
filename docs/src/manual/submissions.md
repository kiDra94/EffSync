---
description: Eine Arbeit zu einer Aufgabe abgeben, sie bewerten und die eigenen Noten sehen.
appRoutes: [Grades]
---

# Abgaben und Bewertungen

## Abgeben (Schülerinnen und Schüler)

Eine Abgabe ist eine Datei, die mit einer Aufgabe verknüpft ist. Du hast drei Wege:

1. **In den Details der Aufgabe:** unter <Ui k="detail.submissions" /> auf <Ui k="detail.upload" /> klicken und die Datei wählen.
2. **Auf dem Board:** im Menü der Karte (drei Punkte) <Ui k="board.upload" /> wählen.
3. **Unter <Ui k="nav.documents" />:** bei <Ui k="documents.linkTask" /> die Aufgabe wählen, dann die Datei hochladen. <Ui k="documents.linkHint" />

Nach dem Hochladen steht <Ui k="detail.uploaded" /> und die Datei erscheint in der Liste der Abgaben, zuerst als <Ui k="detail.open" />. Du kannst mehrere Dateien abgeben.

::: info Erlaubte Dateien
Bis **25 MB** pro Datei. <Ui k="upload.badType" />
:::

Die Lehrkräfte der Aufgabe bekommen eine Benachrichtigung über deine Abgabe: wer sie angelegt hat und wer unter ihren Mitgliedern Lehrkraft ist.

## Bewerten (Lehrkräfte)

Auf der <Ui k="nav.dashboard" /> siehst du, wie viele Abgaben auf deine Bewertung warten. Bewerten kannst du an drei Stellen:

- **In den Details der Aufgabe**, unter <Ui k="detail.submissions" />: Neben jeder offenen Abgabe steht <Ui k="board.grade" />.
- **Auf dem Board**, im Menü der Karte: <Ui k="board.grade" /> zeigt alle Abgaben dieser Aufgabe in einem Fenster.
- **Unter <Ui k="nav.documents" />**, mit dem Hut-Symbol in der Zeile der Abgabe. Der Filter <Ui k="documents.filter.grade" />: <Ui k="documents.filter.open" /> zeigt alles, was noch nicht bewertet ist.

![Die Abgaben in den Details einer Aufgabe](/screenshots/de/task-submissions.webp)

Ein Klick auf den Dateinamen öffnet die Abgabe im Browser (PDF, Bilder und Text), andere Formate werden heruntergeladen.

Im Bewertungsfenster trägst du eine Note **oder** Punkte ein (<Ui k="gradeModal.gradeHint" />) und ein <Ui k="gradeModal.feedback" />. Eines von beiden reicht.

::: warning Nach der Bewertung ist die Aufgabe gesperrt
<Ui k="gradeModal.lockNote" /> Soll die Schülerin oder der Schüler nachbessern, setzt die Person, die die Aufgabe erstellt hat, eine neue Deadline (siehe [Gesperrte Aufgaben](./tasks#gesperrte-aufgaben)).
:::

Die Schülerin oder der Schüler wird über die Bewertung benachrichtigt.

## Meine Bewertungen

Unter <Ui k="nav.grades" /> sehen Schülerinnen und Schüler alle bewerteten Abgaben: Datei, Aufgabe, Note, wer bewertet hat und wann, und das Feedback.

![Meine Bewertungen](/screenshots/de/grades.webp)

Die Zahl bei <Ui k="dashboard.kpi.grades" /> auf der Übersicht zählt diese Bewertungen.
