---
description: Accounts, roles and permissions, the audit log, subjects, rooms and departments (for admins).
appRoutes: [AdminUsers, AuditLog, SubjectList, RoomList, DepartmentList]
---

# Administration

The areas under <Ui k="nav.admin" /> in the navigation are shown only to people with the role <Ui k="role.admin" /> or <Ui k="role.superuser" />.

## Accounts

<Ui k="nav.users" /> → tab <Ui k="admin.tab.accounts" />. On the left are all people. Search with <Ui k="admin.search" />; a click shows the account on the right.

![Managing accounts](/screenshots/en/admin-users.webp)

- **Create:** <Ui k="admin.newAccount" />, then <Ui k="admin.username" /> (<Ui k="admin.usernameHint" />), <Ui k="admin.email" />, <Ui k="admin.firstname" />, <Ui k="admin.lastname" /> and a first <Ui k="admin.password" />. <Ui k="admin.passwordHint" /> A new account gets the role <Ui k="role.student" />; you give it another one under [Roles and permissions](#roles-and-permissions).
- **Change:** <Ui k="admin.editAccount" />.
- **View:** <Ui k="admin.viewProfile" /> opens the person's profile.
- **Delete:** <Ui k="admin.deleteAccount" />, then <Ui k="admin.deleteForGood" />. Shared content (tasks, chat, documents) stays, under <Ui k="comments.deletedUser" />.

Whoever signs up on their own gets the role <Ui k="role.student" />. Teachers get their role from you.

## Roles and permissions

Tab <Ui k="admin.tab.access" />: pick a person on the left, then on the right

- <Ui k="admin.addRole" />: pick a role from the list, for example <Ui k="role.teacher" />. The x on a role takes it away again. <Ui k="admin.lastHolder" :p="{ name: '…' }" />
- <Ui k="admin.addPermission" />: a single permission, also for a limited time with <Ui k="admin.validFrom" /> and <Ui k="admin.validTo" />. <Ui k="admin.validToHint" />

Roles are usually enough. Direct permissions are for exceptions, for example a teacher who keeps timetables for one term.

Tab <Ui k="admin.tab.system" />: here you set which permissions a role has. Every permission has the flags <Ui k="admin.flag.read" />, <Ui k="admin.flag.write" /> and <Ui k="admin.flag.execute" />; they apply to all roles with this permission. Every change is saved at once.

::: warning Careful with the system configuration
A change here applies at once to everyone with the role. Don't take permissions from the role <Ui k="role.admin" /> that you need yourself to change it back.
:::

## Resetting two-factor authentication

If someone has lost the phone with their authenticator app, they can't sign in any more. In the tab <Ui k="admin.tab.accounts" /> the account shows under <Ui k="admin.twoFactor" /> whether 2FA is <Ui k="admin.twoFactorOn" />. Then there is the button <Ui k="admin.resetTwoFactor" />; after the question the person signs in with the password only and sets up 2FA again in their profile. Your own account has no such button: you turn your own 2FA off in your profile.

## Audit log

<Ui k="nav.audit" />: <Ui k="audit.sub" />

![The audit log](/screenshots/en/audit-log.webp)

Filter with <Ui k="audit.action" /> (<Ui k="audit.actionHint" />), <Ui k="audit.from" /> and <Ui k="audit.to" />, then <Ui k="audit.filter" />. <Ui k="audit.newer" /> and <Ui k="audit.older" /> page through. A deleted task is marked <Ui k="audit.deleted" />.

## Subjects, rooms and departments

Three lists that work the same way: search field at the top, a button to create, the pencil to edit, the bin to delete. Before deleting you type the name to confirm.

| Area | Fields | for |
| --- | --- | --- |
| <Ui k="nav.subjects" /> | <Ui k="subjects.name" />, <Ui k="subjects.short" /> | the subjects in the timetable |
| <Ui k="nav.rooms" /> | <Ui k="rooms.name" />, <Ui k="rooms.type" />, <Ui k="rooms.capacity" />, <Ui k="rooms.building" /> | the rooms in the timetable |
| <Ui k="nav.departments" /> | <Ui k="departments.name" /> | the departments classes belong to |

The order when setting up a school: departments, subjects and rooms → [timetables](./calendar#keeping-timetables-administration) → [classes](./classes#creating-classes-administration) → accounts and roles.
