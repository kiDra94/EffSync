---
description: Uploading, opening, renaming and filtering files, and personal notes.
appRoutes: [DocumentList, NoteLists]
---

# Documents and notes

## Documents

Under <Ui k="nav.documents" /> are all files uploaded to EffSync, including the submissions and the files from the chat.

- Students see their own documents and those shared with them.
- Teachers and the administration see all documents.

![The documents](/screenshots/en/documents.webp)

### Uploading

Drag a file into the field at the top, or click <Ui k="documents.chooseFile" />. If the file is a submission, first pick the task at <Ui k="documents.linkTask" />.

::: info Limits
<Ui k="documents.rules" />
:::

If the file is too large or of another format, EffSync shows <Ui k="upload.tooLarge" /> or the list of allowed formats, and uploads nothing.

### Finding

Above the table you filter by <Ui k="documents.filter.search" /> (<Ui k="documents.filter.searchHint" />), <Ui k="documents.filter.task" /> and <Ui k="documents.filter.grade" />, and change the <Ui k="documents.filter.sort" />. <Ui k="documents.filter.reset" /> puts everything back.

### A row's actions

| Icon | Action | who |
| --- | --- | --- |
| eye | <Ui k="documents.open" /> | everyone who sees the document |
| arrow down | <Ui k="documents.download" /> | everyone who sees the document |
| pencil | <Ui k="documents.rename" /> | students their own files not graded yet; teachers files of their tasks; the administration all |
| cap | <Ui k="documents.grade.action" /> | teachers, for students' files |
| bin | <Ui k="documents.delete" /> | students their own files not graded yet; teachers their own and the files of their tasks not graded yet; the administration all |

**Open** shows PDF, images and text in a new tab. Its address starts with `blob:`: that is right, the browser shows a copy that exists only in this tab. Other formats (Word, for example) are downloaded, and EffSync says: <Ui k="documents.downloadedInstead" />

A graded submission shows the grade and the feedback below it. More in [Submissions and grades](./submissions).

## Notes

<Ui k="nav.notes" /> are for you only: nobody else sees them.

![The notes](/screenshots/en/notes.webp)

- <Ui k="notes.new" />: enter <Ui k="notes.title" />, text and priority and click <Ui k="notes.create" />.
- The pencil edits a note, the bin deletes it after asking.
- <Ui k="notes.search" /> and the priority picker find a note again.

It is quicker on the [overview](./overview#the-overview-page): type into <Ui k="dashboard.quickNote" />, <Ui k="dashboard.save" />, done.
