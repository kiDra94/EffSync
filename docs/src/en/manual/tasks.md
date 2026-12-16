---
description: Viewing, creating and editing tasks and projects, with subtasks, members, comments and templates.
appRoutes: [TaskList, TaskDetail, TemplateLists]
---

# Tasks and projects

A **task** has a title, a deadline, a priority and a status. If it has **subtasks**, it is a **project**: its progress comes from the subtasks.

Under <Ui k="nav.tasks" /> you see the projects and tasks of your classes and your private tasks.

## Board and list

![The board](/screenshots/en/tasks-board.webp)

At the top right you switch between <Ui k="tasks.board" /> and <Ui k="tasks.list" />.

- On the **board** every column is a status: <Ui k="status.todo" />, <Ui k="status.progress" />, <Ui k="status.review" />, <Ui k="status.hold" /> and <Ui k="status.done" />. Drag a card to another column to change its status. With the keyboard, use the card's menu (<Ui k="board.moveTo" :p="{ status: '…' }" />).
- The **list** shows the same tasks as a table, handy for sorting.

![The list](/screenshots/en/tasks-list.webp)

A card shows the priority, the deadline (red when overdue), the subtasks, the progress, the number of comments and files, and the people. <Ui k="board.private" /> means: only you are on the task.

::: info Done only at 100 %
A task moves to <Ui k="status.done" /> only with 100 % progress (<Ui k="board.needs100" />).
:::

### Filtering and sorting

Above the board you filter with <Ui k="toolbar.search" />, <Ui k="toolbar.mine" />, <Ui k="toolbar.priority" />, <Ui k="toolbar.dueLabel" /> (for example <Ui k="toolbar.due.overdue" /> or <Ui k="toolbar.due.week" />) and <Ui k="toolbar.tags" />. On the right you pick the order, such as <Ui k="toolbar.sort.date" /> or <Ui k="toolbar.sort.priority" />.

## Creating a task

1. Click <Ui k="nav.newTask" /> (top left or on the board), or **+** above a column to create the task with that status.
2. Optional: pick a [template](#templates) at <Ui k="template.label" />; the form fills itself in.
3. Enter a <Ui k="form.title" /> (3 to 100 characters).
4. Pick priority and status. From the priority <Ui k="priority.high" /> on, the task needs a <Ui k="form.description" /> of at least 10 characters.
5. Enter the <Ui k="form.deadline" /> with date **and** time. It lies in the future, at most 5 years.
6. Optional: tags (<Ui k="form.tagsHint" />), subtasks with <Ui k="subtaskBuilder.add" />, <Ui k="form.members" /> and <Ui k="form.assignee" />: one person from the same list as the members. They get the deadline reminders; the card and the details show them. Only the creator and the administration may change it.
7. Click <Ui k="form.create" />.

![A new task](/screenshots/en/task-new.webp)

If fields aren't right, the form shows <Ui k="form.fixErrors" /> and marks them.

## A task's details

A click on a card opens the details on the right. At the top you jump to <Ui k="detail.overview" />, <Ui k="detail.subtasks" />, <Ui k="detail.submissions" /> and <Ui k="detail.comments" />.

![A task's details](/screenshots/en/task-detail.webp)

- You change <Ui k="detail.status" /> and <Ui k="toolbar.priority" /> right there in their pickers.
- <Ui k="board.chat" /> opens a chat with everyone on the task.
- The chain icon (<Ui k="detail.copyLink" />) copies the task's address, for example for a message.
- The menu with the three dots offers <Ui k="board.edit" />, <Ui k="detail.saveTemplate" /> and <Ui k="board.delete" />, as far as you may.

You can bookmark the details' address; it opens exactly this task.

## Subtasks and completion rule

A project is made of subtasks. In the details, <Ui k="detail.addSubtask" /> under <Ui k="detail.subtasks" /> adds more, and you tick off the ones that are done.

Without a rule you complete the project yourself (<Ui k="detail.noRule" />). With <Ui k="detail.setRule" /> you decide when it counts as done:

| Operator | Meaning |
| --- | --- |
| <Ui k="rule.AND" /> | all subtasks must be done |
| <Ui k="rule.OR" /> | at least one must be done |
| <Ui k="rule.XOR" /> | exactly one must be done |
| <Ui k="rule.NOT" /> | the subtask must not be done |

Groups can be nested. <Ui k="ruleBuilder.example" />

With <Ui k="ruleBuilder.auto" /> the project moves to <Ui k="status.done" /> by itself as soon as the rule is met.

## Members and rights

Under <Ui k="detail.members" /> are all who work on the task. Every member has three rights:

- <Ui k="members.flag.readHint" />
- <Ui k="members.flag.writeHint" />
- <Ui k="members.flag.executeHint" />

Whoever created the task may do everything. <Ui k="members.add" /> brings in more people; <kbd>Ctrl</kbd>/<kbd>Cmd</kbd> or <kbd>Shift</kbd> selects several.

| Who | may |
| --- | --- |
| creator, administration | edit, change the status, plan subtasks, delete |
| member with <Ui k="members.flag.write" /> | edit and change the status |
| member, assignee | change the status |

## Comments and mentions

Write questions and hints under <Ui k="detail.comments" />. <Ui k="comments.hint" /> `@username` mentions someone; that person gets a notification of their own.

Below are the <Ui k="remarks.title" />: <Ui k="remarks.hint" />

## Locked tasks

Nobody can edit or move a task marked <Ui k="board.locked" />. That happens:

- **automatically** when the deadline has passed and the task isn't done (<Ui k="lock.overdue" />). EffSync checks this every hour and notifies the assignee.
- **after grading**: <Ui k="lock.graded" />
- **by hand**, by whoever created the task.

Whoever created the task unlocks it: in the details click <Ui k="lock.unlock" />, set a <Ui k="lock.newDeadline" /> and <Ui k="lock.unlockSave" />.

## Editing and deleting

<Ui k="board.edit" /> opens the same form as creating. <Ui k="board.delete" /> asks first: you type the task's title to confirm. <Ui k="deleteTask.warning" />

The creator and the administration may delete. Deleted tasks stay visible in the [audit log](./admin#audit-log).

## Templates

Under <Ui k="nav.templates" /> you keep recurring tasks, for example "lab report". <Ui k="templates.sub" />

![The templates](/screenshots/en/templates.webp)

- <Ui k="templates.new" /> creates a template with a name and a description.
- In a task's details, <Ui k="detail.saveTemplate" /> saves it as a template.
- When creating a task you pick it at <Ui k="template.label" />.

<Ui k="templates.deleteText" />
