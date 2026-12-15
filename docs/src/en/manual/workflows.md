---
description: Typical workflows step by step, for students, teachers and the administration.
appRoutes: []
---

# Workflows by role

## Students

### Handing in a task

1. <Ui k="nav.dashboard" /> → <Ui k="dashboard.dueSoon" />: which task is next?
2. Open the task and read the description. Unclear? Ask under <Ui k="detail.comments" />, with `@username` of the teacher.
3. Set the status to <Ui k="status.progress" />, so everyone sees you're on it.
4. Done? In the details under <Ui k="detail.submissions" /> → <Ui k="detail.upload" />.
5. Set the status to <Ui k="status.review" />.
6. Once the teacher has graded it, a notification comes; the grade is under <Ui k="nav.grades" />.

Details: [Submissions and grades](./submissions).

### Organising group work

1. <Ui k="nav.newTask" />: create the project with title, deadline and subtasks, one per work package.
2. Add the group at <Ui k="form.members" />.
3. Open the group's chat with <Ui k="board.chat" /> and agree who takes which subtask.
4. Whoever is done ticks off their subtask. The project's progress grows with it.

Details: [Subtasks and completion rule](./tasks#subtasks-and-completion-rule).

### Keeping track

- The [calendar](./calendar) with <Ui k="calendar.showLessons" /> shows deadlines and lessons together.
- Under [E-mail notifications](./profile#e-mail-notifications) turn on the <Ui k="email.digest" />: everything unread by mail once a day or once a week.

## Teachers

### Setting a task for the class

1. <Ui k="nav.newTask" />: title, description, deadline with time, priority.
2. Add the students at <Ui k="form.members" />.
3. <Ui k="form.create" />. All members get a notification.
4. Does this task come up again? In the details → <Ui k="detail.saveTemplate" />. Next time you pick it at <Ui k="template.label" />.

### Grading submissions

1. The <Ui k="nav.dashboard" /> shows: <Ui k="dashboard.toGrade" :p="{ n: 2 }" />.
2. <Ui k="nav.documents" /> → filter <Ui k="documents.filter.grade" />: <Ui k="documents.filter.open" />.
3. Open the submission and read it.
4. Grade it with the cap icon: grade or points, and feedback.
5. The task is locked for the student afterwards. If they should improve it: set a new deadline (see [Locked tasks](./tasks#locked-tasks)).

Internal notes on the grading, which the student doesn't get as a notification, go into the <Ui k="remarks.title" /> below the comments.

### Talking to the class

- <Ui k="nav.classes" /> → the class → <Ui k="classes.chat" /> for everyone.
- <Ui k="nav.chat" /> → <Ui k="chat.new" /> → <Ui k="chat.newDirect" /> for one person.
- <Ui k="board.chat" /> in a task for everyone working on it.

## Administration

### Setting up a new school year

1. Add what is missing under <Ui k="nav.departments" />, <Ui k="nav.subjects" /> and <Ui k="nav.rooms" />.
2. Under <Ui k="nav.schedules" /> create a timetable (<Ui k="schedules.newTitle" />) with its period and enter the lessons.
3. Under <Ui k="nav.classes" /> create or change the classes: department, head teacher, timetable.
4. New teachers: create an account under <Ui k="nav.users" /> and give it the role <Ui k="role.teacher" />.
5. Students sign up themselves or get an account; then put them into their class.

Details: [Administration](./admin).

### Someone can't get into their account

| Problem | Solution |
| --- | --- |
| Forgotten password | The person uses [Forgotten password](./sign-in#forgotten-password). |
| Confirmation mail missing | Try to sign in: EffSync sends the link again. |
| Phone with 2FA lost | Have the 2FA reset ([Administration](./admin#resetting-two-factor-authentication)). |
| <Ui k="auth.error.accountLocked" /> | Wait 15 minutes ([more](./troubleshooting#too-many-attempts)). |
| <Ui k="auth.error.tooMany" /> | Wait a minute ([more](./troubleshooting#too-many-attempts)). |
| The account should go | <Ui k="admin.deleteAccount" />; shared content stays. |
