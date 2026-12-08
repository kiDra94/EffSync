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

  // FE9 review: the board's menu and the panel decide the same way
  it('decides edit, delete and template the same way everywhere', async () => {
    const { taskRights } = await import('./tasks')
    const task = { created_by: 2, assigned_to: 4, task_members: [{ user_id: 5 }] }
    expect(taskRights(task, 2, 'teacher')).toEqual({ edit: true, delete: true, template: true })
    expect(taskRights(task, 3, 'teacher')).toEqual({ edit: true, delete: false, template: true })
    expect(taskRights(task, 4, 'student')).toEqual({ edit: true, delete: false, template: false })
    expect(taskRights(task, 8, 'student')).toEqual({ edit: false, delete: false, template: false })
    expect(taskRights(task, 9, 'admin')).toMatchObject({ delete: true })
    expect(taskRights({ ...task, is_locked: true }, 2, 'teacher')).toMatchObject({ edit: false })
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
