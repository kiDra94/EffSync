<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { CircleCheck, Eye, Flag, TriangleAlert } from '@lucide/vue';

// #147 FE11 (frames 10-2, 13-2): a task in the calendar, coloured by its
// state or priority, with an icon; dragged onto another day (desktop)
const props = defineProps({
  event: { type: Object, required: true },
  dateKey: { type: String, required: true },
  drag: { type: Object, default: null },
  showTime: { type: Boolean, default: false },
});
const emit = defineEmits(['open']);
const { t } = useI18n();

const ICONS = { done: CircleCheck, overdue: TriangleAlert, review: Eye, flag: Flag };
// written out, so check:i18n sees every key in use
const STATE_KEYS = { done: 'calendar.state.done', overdue: 'calendar.state.overdue', review: 'calendar.state.review' };
const canDrag = computed(() => Boolean(props.drag) && props.event.draggable);
const label = computed(() => [props.event.time, props.event.title, STATE_KEYS[props.event.icon] ? t(STATE_KEYS[props.event.icon]) : '']
  .filter(Boolean).join(', '));
</script>

<template>
  <!-- a div, not a <button>: Firefox doesn't start a drag from a button (FE11 review) -->
  <div
    role="button"
    tabindex="0"
    class="cal-chip"
    :class="`tone-${event.tone}`"
    :draggable="canDrag ? 'true' : 'false'"
    :title="label"
    :aria-label="label"
    @click="emit('open', event)"
    @keydown.enter.prevent="emit('open', event)"
    @keydown.space.prevent="emit('open', event)"
    @dragstart="canDrag && drag.start(event, dateKey, $event)"
    @dragend="canDrag && drag.end()"
  >
    <component :is="ICONS[event.icon]" class="cal-chip__icon" aria-hidden="true" />
    <span v-if="showTime && event.time" class="cal-chip__time num">{{ event.time }}</span>
    <span class="cal-chip__title">{{ event.title }}</span>
  </div>
</template>

<style scoped>
.cal-chip { display: flex; align-items: center; gap: 4px; width: 100%; min-width: 0; min-height: 24px; padding: 2px 6px; border-radius: 6px; font: 600 var(--fs-xs) / 1.3 var(--font); text-align: left; cursor: pointer; user-select: none; }
.cal-chip[draggable="true"] { cursor: grab; }
.cal-chip:hover { filter: brightness(0.97); }
.cal-chip:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: 1px; }
.cal-chip__icon { width: 13px; height: 13px; flex: none; }
.cal-chip__time { flex: none; font-weight: 500; }
.cal-chip__title { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tone-done { background: var(--st-done-bg); color: var(--st-done); }
.tone-overdue { background: var(--st-overdue-bg); color: var(--st-overdue); }
.tone-review { background: var(--st-review-bg); color: var(--st-review); }
/* an 8 % tint keeps every tone at 4.7:1 or more (axe, FE11; 12 % gave 4.46:1) */
.tone-prio-low { background: color-mix(in srgb, var(--prio-low) 8%, var(--bg-sheet)); color: var(--prio-low); }
.tone-prio-mid { background: color-mix(in srgb, var(--prio-mid) 8%, var(--bg-sheet)); color: var(--prio-mid); }
.tone-prio-high { background: color-mix(in srgb, var(--prio-high) 8%, var(--bg-sheet)); color: var(--prio-high); }
.tone-prio-urgent { background: color-mix(in srgb, var(--prio-urgent) 8%, var(--bg-sheet)); color: var(--prio-urgent); }
</style>
