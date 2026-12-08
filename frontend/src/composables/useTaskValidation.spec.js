import { describe, it, expect, afterEach, vi } from 'vitest'
import { useTaskValidation } from './useTaskValidation'

// T100 (M16): COMPLETED needs 100 %; 100 % on an open task is allowed (the
// checkbox completes it), so it's only a hint. #147 FE10: the messages are
// keys (validation.*), translated where they are shown
describe('useTaskValidation status and progress', () => {
  it('rejects COMPLETED below 100 %', () => {
    const { validateStatusProgress, errors } = useTaskValidation()

    expect(validateStatusProgress('COMPLETED', 80)).toBe(false)
    expect(errors.progress).toBe('validation.completedNeeds100')
  })

  it('accepts 100 % on an open task and only hints at completing it', () => {
    const { validateStatusProgress, errors, warnings } = useTaskValidation()

    expect(validateStatusProgress('IN_PROGRESS', 100)).toBe(true)
    expect(errors.status).toBe('')
    expect(warnings.status).toBe('validation.canComplete')
  })
})

// #147 FE10 (decision K5): the deadline in local time, with a required time
describe('useTaskValidation deadline', () => {
  afterEach(() => vi.useRealTimers())

  it('asks for the time when only a date is given', () => {
    const { validateDeadline, errors } = useTaskValidation()
    expect(validateDeadline('2026-12-01')).toBe(false)
    expect(errors.deadline).toBe('validation.deadlineTime')
  })

  it('needs a deadline in the future, read as local time', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 10, 19, 10, 0))
    const { validateDeadline, errors } = useTaskValidation()
    expect(validateDeadline('')).toBe(false)
    expect(errors.deadline).toBe('validation.deadlineRequired')
    expect(validateDeadline('2026-11-19T09:59')).toBe(false)
    expect(errors.deadline).toBe('validation.deadlinePast')
    expect(validateDeadline('2026-11-19T10:01')).toBe(true)
    expect(errors.deadline).toBe('')
  })
})
