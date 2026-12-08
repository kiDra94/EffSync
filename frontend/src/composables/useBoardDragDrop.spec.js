import { ref } from 'vue'
import { mount } from '@vue/test-utils'
import { useBoardDragDrop } from './useBoardDragDrop'

// #147 FE8: drag and drop between the board's columns with mouse and touch;
// the keyboard path is the card's status menu (TaskBoard.spec.js)
describe('useBoardDragDrop', () => {
  let columns, onMove, dnd, scroller, pageScroller

  // two columns side by side: TODO from x 0 to 200, IN_PROGRESS from 200 to 400
  const hitTest = (x) => columns[x < 200 ? 0 : 1]
  const event = (type, x, y = 100, extra = {}) => Object.assign(new Event(type, { bubbles: true, cancelable: true }), { clientX: x, clientY: y, button: 0, pointerType: 'mouse', pointerId: 1, ...extra })

  beforeEach(() => {
    vi.useFakeTimers()
    columns = ['TODO', 'IN_PROGRESS'].map((status) => {
      const column = document.createElement('section')
      column.dataset.status = status
      return column
    })
    columns.forEach((column) => document.body.appendChild(column))
    onMove = vi.fn()
    scroller = ref(Object.assign(document.createElement('div'), { scrollBy: vi.fn() }))
    scroller.value.getBoundingClientRect = () => ({ left: 0, right: 400, top: 0, bottom: 600 })
    pageScroller = Object.assign(document.createElement('div'), { scrollBy: vi.fn() })
    pageScroller.getBoundingClientRect = () => ({ left: 0, right: 400, top: 0, bottom: 600 })
    mount({ setup() { dnd = useBoardDragDrop({ onMove, scroller, hitTest, pageScroller: () => pageScroller }); return () => null } })
  })
  afterEach(() => {
    vi.useRealTimers()
    document.body.innerHTML = ''
  })

  const press = (task, x, extra, options) => dnd.onPointerDown(event('pointerdown', x, 100, extra), task, options)
  const moveTo = (x, y, extra) => window.dispatchEvent(event('pointermove', x, y, extra))
  const release = (x, extra) => window.dispatchEvent(event('pointerup', x, 100, extra))

  it('moves a card to the column it is dropped on', () => {
    press({ task_id: 7, status: 'TODO' }, 50)
    moveTo(60, 100)
    moveTo(250, 100)
    expect(dnd.over.value).toBe('IN_PROGRESS')
    release(250)
    expect(onMove).toHaveBeenCalledWith({ task_id: 7, status: 'TODO' }, 'IN_PROGRESS')
    expect(dnd.dragging.value).toBeNull()
  })

  it('does nothing on a drop into the same column or on a mere click', () => {
    press({ task_id: 7, status: 'TODO' }, 50)
    moveTo(80, 100)
    release(80)
    press({ task_id: 7, status: 'TODO' }, 50)
    release(52)
    expect(onMove).not.toHaveBeenCalled()
  })

  it('cancels with Escape', () => {
    press({ task_id: 7, status: 'TODO' }, 50)
    moveTo(250, 100)
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    expect(dnd.dragging.value).toBeNull()
    release(250)
    expect(onMove).not.toHaveBeenCalled()
  })

  // FE8 review: a finger on the card scrolls the page; the grip handle drags
  // (touch-action: none there, so the browser doesn't take the gesture)
  it('drags by touch only from the grip handle, and lets a finger on the card scroll', () => {
    press({ task_id: 7, status: 'TODO' }, 50, { pointerType: 'touch' })
    moveTo(250, 100, { pointerType: 'touch' })
    release(250, { pointerType: 'touch' })
    expect(onMove).not.toHaveBeenCalled()

    press({ task_id: 7, status: 'TODO' }, 50, { pointerType: 'touch' }, { handle: true })
    moveTo(250, 100, { pointerType: 'touch' })
    expect(dnd.dragging.value).toMatchObject({ task_id: 7 })
    release(250, { pointerType: 'touch' })
    expect(onMove).toHaveBeenCalledWith({ task_id: 7, status: 'TODO' }, 'IN_PROGRESS')
  })

  it('scrolls the board near its edges while dragging', () => {
    press({ task_id: 7, status: 'TODO' }, 50)
    moveTo(390, 100)
    vi.advanceTimersByTime(50)
    expect(scroller.value.scrollBy).toHaveBeenCalledWith(expect.objectContaining({ left: expect.any(Number) }))
    expect(scroller.value.scrollBy.mock.calls[0][0].left).toBeGreaterThan(0)
  })

  // FE8 review: on phones the columns stack and the page scrolls, not the board
  it('scrolls the page near its top and bottom while dragging', () => {
    press({ task_id: 7, status: 'TODO' }, 50)
    moveTo(80, 590)
    vi.advanceTimersByTime(50)
    expect(pageScroller.scrollBy.mock.calls[0][0].top).toBeGreaterThan(0)
  })

  it("doesn't drag what may not be dragged", () => {
    mount({ setup() { dnd = useBoardDragDrop({ onMove, scroller, hitTest, canDrag: () => false }); return () => null } })
    press({ task_id: 7, status: 'TODO' }, 50)
    moveTo(250, 100)
    release(250)
    expect(onMove).not.toHaveBeenCalled()
  })

  it("doesn't let the click after a drop open the card", () => {
    const opened = vi.fn()
    columns[1].addEventListener('click', opened)
    press({ task_id: 7, status: 'TODO' }, 50)
    moveTo(250, 100)
    release(250)
    columns[1].dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(opened).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    columns[1].dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(opened).toHaveBeenCalledTimes(1)
  })
})
