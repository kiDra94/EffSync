---
description: Viewing classes, keeping their students and teachers, and creating classes.
appRoutes: [ClassList, ClassDetail]
---

# Classes

<Ui k="nav.classes" /> is there for teachers and the administration. Both see all classes of the school.

## A class

A click on a class opens it. At the top are its name, the <Ui k="classes.head" /> and the button <Ui k="classes.chat" />; below, four tabs:

- <Ui k="classes.tab.overview" />: <Ui k="classes.department" />, <Ui k="classes.head" />, number of students.
- <Ui k="classes.tab.students" :p="{ n: '…' }" />: all students of the class.
- <Ui k="classes.tab.teachers" :p="{ n: '…' }" />: the <Ui k="classes.teachers" />.
- <Ui k="classes.tab.schedule" />: the class's timetable with its period.

![A class](/screenshots/en/class-detail.webp)

<Ui k="classes.chat" /> opens the class's chat; the first time, EffSync creates it. See [Chat](./chat).

## Assigning students and teachers

Whoever heads the class, teaches in it or belongs to the administration sees the button <Ui k="classes.editMembers" /> on the tabs for <Ui k="classes.students" /> and teachers:

1. Click <Ui k="classes.editMembers" />.
2. Select or deselect people. If a person shows <Ui k="classes.changesClass" />, they are in another class right now and move here when you save. Only the administration may do that.
3. Save.

A student is always in one class at most.

## Creating classes (administration)

The administration creates a class under <Ui k="nav.classes" /> with <Ui k="classes.newTitle" />: <Ui k="classes.name" /> (<Ui k="classes.nameHint" />), <Ui k="classes.department" />, <Ui k="classes.head" /> and timetable. A class's card lets you edit or delete it. <Ui k="classes.deleteText" />

Departments and timetables come first, under [Administration](./admin#subjects-rooms-and-departments) and [Timetables](./calendar#keeping-timetables-administration).
