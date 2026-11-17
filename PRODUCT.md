# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Students** at an HTL (higher technical college, e.g. HTL BULME Graz). They check what is due and when, submit files for a task, see their grades, chat with classmates and teachers about a task, and keep their own to-dos and quick notes.
- **Teachers** post tasks for a class or project group, add members, follow progress and grade submissions with remarks.
- **School admins and the superuser** manage accounts, roles, time-limited permissions, classes, subjects, rooms, departments and timetables, and read the audit log.
- Everyone works mostly on laptops, in class and at home, often for long periods (`thesis/content/06_TechnologienUndSystemarchitektur.tex:66`). Phones have to work too (NFA-11).
- The same account serves school work and private use: private tasks as a to-do list, and quick notes.

## Product Purpose

EffSync ("Efficient Synchronization") is a task management system for schools. Tasks, deadlines, submissions, grades and chat live in one place, so students and teachers stop switching between separate tools. Success means a student finds what is due in seconds, and a teacher posts a task and assigns people without searching for where to do it (usability test, `08_TestingUndQualitätssicherung.tex:184-283`).

## Positioning

- Tasks and chat are linked natively in one data model: a group chat can belong to a task.
- Subtasks can be combined with logical rules (UND, ODER, XOR, NICHT), so a parent task completes itself when its rule is met. Trello and Jira don't have this (`09_Ergebnisse.tex:91-107`).
- Hand-in and grading happen inside the task, with feedback per submission.
- It works both for school and for private to-dos and notes.

## Operating Context

- School day: a teacher posts an assignment with a deadline; students upload their work; the teacher grades it; the task completes.
- Project groups: a top-level task is a "project" with nested subtasks, members with read/write/execute rights per task, and a linked group chat.
- Timetable, lessons and the calendar (day, week, month, year) show deadlines next to lessons.
- Private use: private tasks (only the creator sees them) and notes as a lightweight scratchpad.
- Notifications in the app and by e-mail (deadline reminders, assignments, grades).

## Capabilities and Constraints

- Vue 3 + Vite + Pinia + Vue Router + Bootstrap 5 frontend; NestJS + Prisma + PostgreSQL backend. The redesign is visual only: the API, backend and Prisma schema stay unchanged (FRONTEND_GOALS.md).
- Roles in the school version: Superuser, Admin, Teacher, Student. The company version (Manager, Member, Viewer, teams) is deferred.
- Task statuses: TODO, IN_PROGRESS, IN_REVIEW, ON_HOLD, COMPLETED. "Überfällig" is derived from the deadline. Four priorities: niedrig, mittel, hoch, dringend.
- A task can only be COMPLETED at 100 % progress. Deleting a task requires typing its exact title. A task with subtasks can't be deleted.
- Login: username or e-mail and password, Google sign-in, optional 2FA (TOTP). Password reset by e-mail.
- Uploads up to 25 MB.
- Dark and light mode, saved per user on the server; the toggle sits in the top right.
- The UI language is German.
- Supported browsers: current Chrome, Firefox and Edge.

## Brand Commitments

- Name: **EffSync**, logo `logos/EffSync.svg` (blue `#004aad`, gray `#737373`).
- The look takes the feel of Google Workspace and Trello (clean left sidebar, white space, search at the top, tasks as cards in columns), but simpler and modern. No Google or Trello logos, names, icons or exact brand colors.
- German UI copy; informal "du" address, as in today's app ("Willkommen zurück! … dein Tagesüberblick").

## Evidence on Hand

- The diploma thesis in `thesis/` (read-only) is the source of truth for features and claims; `THESIS_ALIGNMENT.md` maps each claim to the code.
- Seed data for demos: users such as `adminadmin` (superuser), `alehrerin` (teacher) and `ffuchs` (student); classes, subjects, rooms and example tasks. The seed is for development and demos only.
- Usability test with one UX-trained tester in two roles (`08_…:184-283`). There are no customer testimonials, adoption numbers or benchmarks beyond the thesis's own measurements; none may be invented.

## Product Principles

1. **What's due comes first.** Deadline and status are the most readable things on every task.
2. **The main actions are one step away.** Creating a task and opening the chat must never take several navigation steps (usability point P1).
3. **One place per task.** Members, subtasks, submissions, grades and discussion of a task live in its detail, not spread across pages.
4. **School structure stays in the background.** Classes, rooms and permissions are there for admins and teachers without crowding students' screens.
5. **Calm for long sessions.** Low visual noise, both themes equally cared for.

## Accessibility & Inclusion

- WCAG 2.1 AA contrast in light and dark mode; visible keyboard focus; every drag-and-drop action has a keyboard alternative (FRONTEND_GOALS.md decision Q9).
- Works at 375 px phone width (NFA-11).
