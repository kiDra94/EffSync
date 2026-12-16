---
description: The overview, the navigation, the search and the notifications.
appRoutes: [Dashboard]
---

# Overview and navigation

## The screen

![A teacher's overview](/screenshots/en/dashboard-teacher.webp)

- **On the left** the navigation: <Ui k="nav.newTask" /> at the top, the areas below. Which ones you see depends on your role (see below). The number next to <Ui k="nav.tasks" /> is your open tasks.
- **At the top** the search, the switch for the light or dark theme, the bell with the <Ui k="notifications.title" />, the question mark for the <Ui k="help.link" /> (this manual, on the page for the current screen) and your initials with the account menu.
- **In the middle** the area you have open.

On a phone the navigation is at the bottom of the screen; what doesn't fit there is under <Ui k="nav.more" />.

### Which areas you see

| Area | Students | Teachers | Administration |
| --- | :-: | :-: | :-: |
| <Ui k="nav.dashboard" />, <Ui k="nav.tasks" />, <Ui k="nav.calendar" />, <Ui k="nav.chat" />, <Ui k="nav.documents" />, <Ui k="nav.notes" />, <Ui k="nav.templates" /> | ✓ | ✓ | ✓ |
| <Ui k="nav.schedules" /> | ✓ | ✓ | ✓ |
| <Ui k="nav.grades" /> | ✓ | | |
| <Ui k="nav.classes" /> | | ✓ | ✓ |
| <Ui k="nav.users" />, <Ui k="nav.audit" />, <Ui k="nav.subjects" />, <Ui k="nav.rooms" />, <Ui k="nav.departments" /> | | | ✓ |

## The overview page

The <Ui k="nav.dashboard" /> greets you and sums up your day:

- **Key figures** at the very top, for example <Ui k="dashboard.kpi.openTasks" />. As a teacher you also see how many submissions wait for your grade.
- <Ui k="dashboard.dueSoon" />: the next deadlines. Red means overdue.
- <Ui k="dashboard.projects" />: projects with their progress.
- <Ui k="dashboard.today" />: your lessons today, from the timetable.
- <Ui k="dashboard.statusTitle" />: how many tasks are in which status. Overdue ones count only under <Ui k="dashboard.overdue" />.
- <Ui k="dashboard.trends" />: tasks created and done per week or month.
- <Ui k="dashboard.quickNote" /> (at the top on the right): a thought that goes straight into your [notes](./documents#notes). Under it are your four <Ui k="dashboard.recentNotes" />; a click opens the note, <Ui k="dashboard.allNotes" /> or a click on the heading leads to the whole list.

![A student's overview](/screenshots/en/dashboard-student.webp)

## Searching

Click the search field at the top or press the key <kbd>/</kbd>. EffSync searches tasks, projects, people, notes and templates. The arrow keys pick a result, <kbd>Enter</kbd> opens it.

## Notifications

The bell shows a number when there is something new: a new task, a close deadline, a comment, a mention, a grade or a chat message. A click opens the latest ones; <Ui k="notifications.markAll" /> marks them all as read. <Ui k="notifications.all" /> leads to the whole list in your profile.

![The notifications in the profile](/screenshots/en/profile-notifications.webp)

In the list you filter by <Ui k="notifications.filter.unread" />, <Ui k="notifications.filter.tasks" />, <Ui k="notifications.filter.deadlines" />, <Ui k="notifications.filter.documents" /> or <Ui k="notifications.filter.chat" />, and you can delete one or several.

Which ones also come by e-mail you set in your profile under [E-mail](./profile#e-mail-notifications).

## The account menu

A click on your initials at the top right opens:

- <Ui k="account.profile" />: your data, password, two-factor, devices and e-mails ([Profile and settings](./profile)),
- <Ui k="account.settings" />: theme and calendar,
- <Ui k="account.permissions" />: your roles and permissions,
- the <Ui k="language.label" /> (<Ui k="language.de" /> or <Ui k="language.en" />),
- <Ui k="account.logout" />.
