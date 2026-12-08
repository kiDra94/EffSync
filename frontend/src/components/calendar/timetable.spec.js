import { describe, it, expect } from 'vitest'
import { scrollToDefaultTime, SLOT_HEIGHT_PX } from './timetable'

// #147 FE16 (decision K15): the time grid opens at the user's start hour
describe('scrollToDefaultTime', () => {
  it('scrolls to the given hour, a little above it', () => {
    const element = { scrollTop: 0 }
    scrollToDefaultTime(element, 9)
    expect(element.scrollTop).toBe(9 * 2 * SLOT_HEIGHT_PX - 8)
  })

  it('stays at the top for midnight and does nothing without an element', () => {
    const element = { scrollTop: 50 }
    scrollToDefaultTime(element, 0)
    expect(element.scrollTop).toBe(0)
    expect(() => scrollToDefaultTime(null, 7)).not.toThrow()
  })
})
