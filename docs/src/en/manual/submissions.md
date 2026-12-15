---
description: Handing in work for a task, grading it, and seeing your own grades.
appRoutes: [Grades]
---

# Submissions and grades

## Handing in (students)

A submission is a file linked to a task. There are three ways:

1. **In the task's details:** under <Ui k="detail.submissions" /> click <Ui k="detail.upload" /> and choose the file.
2. **On the board:** pick <Ui k="board.upload" /> in the card's menu (three dots).
3. **Under <Ui k="nav.documents" />:** pick the task at <Ui k="documents.linkTask" />, then upload the file. <Ui k="documents.linkHint" />

After the upload you see <Ui k="detail.uploaded" /> and the file appears in the list of submissions, first as <Ui k="detail.open" />. You can hand in several files.

::: info Allowed files
Up to **25 MB** per file. <Ui k="upload.badType" />
:::

The task's teachers get a notification of your submission: whoever created it, and the teachers among its members.

## Grading (teachers)

The <Ui k="nav.dashboard" /> shows how many submissions wait for your grade. You grade in three places:

- **In the task's details**, under <Ui k="detail.submissions" />: next to every open submission is <Ui k="board.grade" />.
- **On the board**, in the card's menu: <Ui k="board.grade" /> shows all submissions of this task in a dialog.
- **Under <Ui k="nav.documents" />**, with the cap icon in the submission's row. The filter <Ui k="documents.filter.grade" />: <Ui k="documents.filter.open" /> shows everything not graded yet.

![The submissions in a task's details](/screenshots/en/task-submissions.webp)

A click on the file name opens the submission in the browser (PDF, images and text); other formats are downloaded.

In the grading dialog you enter a grade **or** points (<Ui k="gradeModal.gradeHint" />) and <Ui k="gradeModal.feedback" />. One of the two is enough.

::: warning After grading, the task is locked
<Ui k="gradeModal.lockNote" /> If the student should improve the work, whoever created the task sets a new deadline (see [Locked tasks](./tasks#locked-tasks)).
:::

The student is notified of the grade.

## My grades

Under <Ui k="nav.grades" /> students see all graded submissions: file, task, grade, who graded it and when, and the feedback.

![My grades](/screenshots/en/grades.webp)

The number at <Ui k="dashboard.kpi.grades" /> on the overview counts these grades.
