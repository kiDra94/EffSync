---
description: Dateien hochladen, öffnen, umbenennen und filtern, und persönliche Notizen.
appRoutes: [DocumentList, NoteLists]
---

# Dokumente und Notizen

## Dokumente

Unter <Ui k="nav.documents" /> liegen alle Dateien, die in EffSync hochgeladen wurden, auch die Abgaben und die Dateien aus dem Chat.

- Schülerinnen und Schüler sehen ihre eigenen und mit ihnen geteilte Dokumente.
- Lehrkräfte und die Verwaltung sehen alle Dokumente.

![Die Dokumente](/screenshots/de/documents.webp)

### Hochladen

Ziehe eine Datei in das Feld oben, oder klicke auf <Ui k="documents.chooseFile" />. Soll die Datei eine Abgabe sein, wähle vorher bei <Ui k="documents.linkTask" /> die Aufgabe.

::: info Grenzen
<Ui k="documents.rules" />
:::

Ist die Datei zu groß oder hat ein anderes Format, zeigt EffSync <Ui k="upload.tooLarge" /> oder die Liste der erlaubten Formate, und lädt nichts hoch.

### Finden

Über der Tabelle filterst du nach <Ui k="documents.filter.search" /> (<Ui k="documents.filter.searchHint" />), <Ui k="documents.filter.task" />, <Ui k="documents.filter.grade" /> und änderst die <Ui k="documents.filter.sort" />. <Ui k="documents.filter.reset" /> stellt alles zurück.

### Die Aktionen einer Zeile

| Symbol | Aktion | wer |
| --- | --- | --- |
| Auge | <Ui k="documents.open" /> | alle, die das Dokument sehen |
| Pfeil nach unten | <Ui k="documents.download" /> | alle, die das Dokument sehen |
| Stift | <Ui k="documents.rename" /> | Schüler ihre eigenen, noch nicht bewerteten Dateien; Lehrkräfte Dateien zu ihren Aufgaben; die Verwaltung alle |
| Hut | <Ui k="documents.grade.action" /> | Lehrkräfte, bei Dateien von Schülerinnen und Schülern |
| Papierkorb | <Ui k="documents.delete" /> | Schüler ihre eigenen, noch nicht bewerteten Dateien; Lehrkräfte ihre eigenen und die noch nicht bewerteten Dateien ihrer Aufgaben; die Verwaltung alle |

**Öffnen** zeigt PDF, Bilder und Text in einem neuen Tab. Die Adresse dort beginnt mit `blob:`: Das ist richtig so, denn der Browser zeigt eine Kopie, die nur in diesem Tab existiert. Andere Formate (zum Beispiel Word) lädt EffSync herunter und sagt: <Ui k="documents.downloadedInstead" />

Eine bewertete Abgabe zeigt die Note und darunter das Feedback. Mehr unter [Abgaben und Bewertungen](./submissions).

## Notizen

<Ui k="nav.notes" /> sind nur für dich: Niemand sonst sieht sie.

![Die Notizen](/screenshots/de/notes.webp)

- <Ui k="notes.new" />: <Ui k="notes.title" />, Text und Priorität eingeben und <Ui k="notes.create" />.
- Der Stift bearbeitet eine Notiz, der Papierkorb löscht sie nach einer Rückfrage.
- Mit <Ui k="notes.search" /> und der Auswahl der Priorität findest du eine Notiz wieder.

Schneller geht es auf der [Übersicht](./overview#die-ubersicht): <Ui k="dashboard.quickNote" /> eintippen, <Ui k="dashboard.save" />, fertig.
