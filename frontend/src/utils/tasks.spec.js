import { isMine, isPrivate, subtaskSummary, isLocked } from './tasks'

// #147 FE8: what a task card shows about a task
describe('task helpers', () => {
  // decision K4: a personal to-do: created by me, nobody else assigned, no other members
  it('calls a task private when only I am on it', () => {
    expect(isPrivate({ created_by: 4, assigned_to: null, task_members: [] }, 4)).toBe(true)
    expect(isPrivate({ created_by: 4, assigned_to: 4, task_members: [{ user_id: 4 }] }, 4)).toBe(true)
    expect(isPrivate({ created_by: 4, assigned_to: 7 }, 4)).toBe(false)
    expect(isPrivate({ created_by: 4, task_members: [{ user_id: 7 }] }, 4)).toBe(false)
    expect(isPrivate({ created_by: 2, assigned_to: 4 }, 4)).toBe(false)
    // FE8 review: without a known user nothing is private
    expect(isPrivate({ created_by: null, assigned_to: null }, null)).toBe(false)
  })

  it('counts the done subtasks of a task among all tasks', () => {
    const tasks = [
      { task_id: 1 },
      { task_id: 2, parent_task_id: 1, status: 'COMPLETED' },
      { task_id: 3, parent_task_id: 1, status: 'TODO' },
    ]
    expect(subtaskSummary(tasks[0], tasks)).toEqual({ done: 1, total: 2 })
    expect(subtaskSummary(tasks[1], tasks)).toBeNull()
  })

  it('sees a lock from the server or a graded submission', () => {
    expect(isLocked({ is_locked: true })).toBe(true)
    expect(isLocked({ is_student_submission_locked: true })).toBe(true)
    expect(isLocked({})).toBe(false)
  })

  // FE9 review: the board's menu and the panel decide the same way;
  // #174 SR5 (decision S1): the same rule as the server's PATCH
  it('decides edit, status, plan, delete and template the same way everywhere', async () => {
    const { taskRights } = await import('./tasks')
    const task = { task_id: 1, created_by: 2, assigned_to: 4, task_members: [{ user_id: 5, flags: 4 }, { user_id: 6, flags: 6 }] }
    const all = { edit: true, status: true, plan: true }
    const writeOnly = { edit: true, status: true, plan: false }
    const statusOnly = { edit: false, status: true, plan: false }
    const nothing = { edit: false, status: false, plan: false }
    expect(taskRights(task, 2, 'teacher')).toEqual({ ...all, delete: true, template: true })
    expect(taskRights(task, 9, 'admin')).toEqual({ ...all, delete: true, template: true })
    expect(taskRights(task, 9, 'superuser')).toMatchObject(all)
    expect(taskRights(task, 6, 'student')).toEqual({ ...writeOnly, delete: false, template: false })
    expect(taskRights(task, 4, 'student')).toEqual({ ...statusOnly, delete: false, template: false })
    expect(taskRights(task, 5, 'student')).toMatchObject(statusOnly)
    // a teacher is no owner of other people's tasks
    expect(taskRights(task, 5, 'teacher')).toEqual({ ...statusOnly, delete: false, template: true })
    expect(taskRights(task, 3, 'teacher')).toEqual({ ...nothing, delete: false, template: true })
    expect(taskRights(task, 8, 'student')).toEqual({ ...nothing, delete: false, template: false })
    expect(taskRights({ ...task, is_locked: true }, 2, 'teacher')).toMatchObject(nothing)
  })

  // the server reads the rights over the task and every task above it
  it('takes the rights from the tasks above, as the server does', async () => {
    const { taskRights } = await import('./tasks')
    const project = { task_id: 1, created_by: 2, parent_task_id: null, task_members: [{ user_id: 5, flags: 4 }, { user_id: 6, flags: 6 }] }
    const part = { task_id: 3, created_by: 7, parent_task_id: 1, task_members: [] }
    const tasks = [project, part]
    expect(taskRights(part, 2, 'teacher', tasks)).toMatchObject({ edit: true, status: true, plan: true })
    expect(taskRights(part, 6, 'student', tasks)).toMatchObject({ edit: true, status: true, plan: false })
    expect(taskRights(part, 5, 'student', tasks)).toMatchObject({ edit: false, status: true, plan: false })
    // without the list only the task itself counts
    expect(taskRights(part, 5, 'student')).toMatchObject({ edit: false, status: false })
  })
})

// #147 FE16 (decision K15): "only my tasks" in the calendar
describe('isMine', () => {
  it('is the creator, the assignee or a member', () => {
    expect(isMine({ created_by: 4 }, 4)).toBe(true)
    expect(isMine({ created_by: 2, assigned_to: 4 }, 4)).toBe(true)
    expect(isMine({ created_by: 2, task_members: [{ user_id: 4 }] }, '4')).toBe(true)
    expect(isMine({ created_by: 2, assigned_to: 3, task_members: [{ user_id: 5 }] }, 4)).toBe(false)
    expect(isMine({ created_by: null }, null)).toBe(false)
  })
})
