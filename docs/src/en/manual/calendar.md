---
description: Seeing and moving deadlines in the calendar, and the school's timetables.
appRoutes: [Calendar, Schedules]
---

# Calendar and timetable

## The calendar

The <Ui k="nav.calendar" /> shows every task on the day it is due, in the colour of its priority.

![The calendar's month view](/screenshots/en/calendar.webp)

- At the top right you pick the view: <Ui k="calendar.view.day" />, <Ui k="calendar.view.week" />, <Ui k="calendar.view.month" /> or <Ui k="calendar.view.year" />.
- <Ui k="calendar.today" /> jumps to today; the arrows page back and forth.
- <Ui k="calendar.showLessons" /> adds your lessons from the timetable.
- A tick means done, a warning triangle overdue.

A click on a task opens its details. If a day has more tasks than fit, <Ui k="calendar.more" :p="{ n: 2 }" /> opens the day view.

### Moving tasks

<Ui k="calendar.dragHint" />: the deadline moves to the new day, the time stays. This works only for tasks you may edit and that aren't locked. Otherwise EffSync shows, for example, <Ui k="calendar.moveForbidden" />

### Calendar settings

Under <Ui k="account.settings" /> (account menu) you set:

- <Ui k="settings.calendar.hideCompleted" />: <Ui k="settings.calendar.hideCompletedHint" />
- <Ui k="settings.calendar.onlyMine" />: <Ui k="settings.calendar.onlyMineHint" />
- <Ui k="settings.calendar.showLessons" />: whether the lessons show right when you open it.
- <Ui k="settings.calendar.dayStart" />: <Ui k="settings.calendar.dayStartHint" />

The settings apply on all your devices.

## Timetables

Under <Ui k="nav.schedules" /> are the school's timetables, each with its period and its number of classes. <Ui k="schedules.current" /> marks the one valid today.

![The timetables](/screenshots/en/schedules.webp)

A click opens the timetable as a week grid: for every weekday the lessons with subject, room and teacher.

You also see your own lessons today on the [overview](./overview#the-overview-page) under <Ui k="dashboard.today" />.

### Keeping timetables (administration)

The administration creates, changes and deletes timetables:

1. <Ui k="schedules.newTitle" />: <Ui k="schedules.name" /> (<Ui k="schedules.nameHint" />), <Ui k="schedules.from" /> and <Ui k="schedules.to" />.
2. Open the timetable and click <Ui k="lessons.editMode" />.
3. <Ui k="lessons.add" /> enters a lesson: <Ui k="lessons.weekday" />, <Ui k="lessons.number" />, <Ui k="lessons.start" />, <Ui k="lessons.end" />, <Ui k="lessons.subject" />, <Ui k="lessons.room" /> and <Ui k="lessons.teacher" />.
4. <Ui k="lessons.done" /> leaves the editing mode.

If a lesson overlaps another one on the same day in the same timetable, the form says so right away. You give a class its timetable at the [class](./classes#creating-classes-administration). Subjects and rooms come from the [administration](./admin#subjects-rooms-and-departments).

<Ui k="schedules.deleteText" />
