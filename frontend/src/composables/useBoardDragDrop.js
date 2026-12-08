import { ref, onBeforeUnmount } from 'vue';

const START_DISTANCE = 6;      // px a pointer moves before a drag starts (a click stays a click)
const EDGE = 48;               // px from a scroller's edge where autoscroll starts
const SCROLL_STEP = 16;        // px per frame of autoscroll

/**
 * #147 FE8: drag and drop of task cards between the board's columns with
 * pointer events. The mouse drags the whole card; a finger only the card's
 * grip handle (touch-action: none there), so a finger elsewhere scrolls the
 * page (FE8 review). The column under the pointer is the element with
 * `data-status`; Escape cancels; near the edges the board scrolls sideways
 * and the page (pageScroller) up and down. A drop on another column calls
 * onMove(task, status). The keyboard path is the card's status menu.
 */
export function useBoardDragDrop({ onMove, scroller, pageScroller = () => null, canDrag = () => true, hitTest = defaultHitTest }) {
    const dragging = ref(null);
    const over = ref(null);
    const offset = ref({ x: 0, y: 0 });
    let pending = null;
    let scrollTimer = null;
    let page = null;
    let last = { x: 0, y: 0 };

    function onPointerDown(event, task, { handle = false } = {}) {
        if (event.button !== 0 || !canDrag(task)) return;
        if (event.pointerType === 'touch' && !handle) return;
        pending = { task, x: event.clientX, y: event.clientY };
        last = { x: event.clientX, y: event.clientY };
        window.addEventListener('pointermove', onMove_);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', cancel);
        window.addEventListener('keydown', onKeydown);
    }

    function start() {
        dragging.value = pending.task;
        over.value = pending.task.status;
        page = pageScroller();
        scrollTimer = setInterval(autoscroll, 16);
    }

    function onMove_(event) {
        if (!pending) return;
        last = { x: event.clientX, y: event.clientY };
        if (!dragging.value) {
            if (Math.hypot(event.clientX - pending.x, event.clientY - pending.y) < START_DISTANCE) return;
            start();
        }
        event.preventDefault?.();
        offset.value = { x: event.clientX - pending.x, y: event.clientY - pending.y };
        over.value = hitTest(event.clientX, event.clientY)?.dataset?.status ?? null;
    }

    const step = (value, low, high) => (value > high - EDGE ? SCROLL_STEP : value < low + EDGE ? -SCROLL_STEP : 0);

    function autoscroll() {
        if (!dragging.value) return;
        const board = scroller?.value?.getBoundingClientRect?.();
        const left = board ? step(last.x, board.left, board.right) : 0;
        if (left) scroller.value.scrollBy({ left });
        const box = page?.getBoundingClientRect?.() ?? { top: 0, bottom: window.innerHeight };
        const top = step(last.y, box.top, box.bottom);
        if (top) (page ?? window).scrollBy({ top });
    }

    function onUp(event) {
        const task = dragging.value;
        const target = task ? hitTest(event.clientX, event.clientY)?.dataset?.status ?? over.value : null;
        stop();
        if (!task) return;
        // the click that follows the drop must not open the card
        window.addEventListener('click', swallow, { capture: true, once: true });
        setTimeout(() => window.removeEventListener('click', swallow, { capture: true }), 0);
        if (target && target !== task.status) onMove(task, target);
    }

    function swallow(event) {
        event.stopPropagation();
        event.preventDefault();
    }

    function onKeydown(event) {
        if (event.key === 'Escape') cancel();
    }

    function cancel() {
        stop();
    }

    function stop() {
        clearInterval(scrollTimer);
        pending = null;
        page = null;
        dragging.value = null;
        over.value = null;
        offset.value = { x: 0, y: 0 };
        window.removeEventListener('pointermove', onMove_);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', cancel);
        window.removeEventListener('keydown', onKeydown);
    }

    onBeforeUnmount(stop);

    return { dragging, over, offset, onPointerDown, cancel };
}

function defaultHitTest(x, y) {
    return document.elementFromPoint(x, y)?.closest('[data-status]') ?? null;
}
