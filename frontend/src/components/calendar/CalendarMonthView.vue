<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { intlLocale } from '@/i18n';
import { monthCells, weekdayNames, lessonsOn } from '@/utils/calendar';
import CalendarChip from '@/components/calendar/CalendarChip.vue';

// the month view (M28; #147 FE11, frames 10-2, 13-2): six weeks with the days
// around the month, tinted weekends, today as a filled circle, the tasks as
// chips (dragged onto another day) and today's lessons (decision K8). On
// phones (`compact`) each day is a button with dots; the agenda shows its day.
const MAX_CHIPS = 3;
const props = defineProps({
  date: { type: Date, required: true },
  now: { type: Date, required: true },
  // dateKey → the day's events, built once by the page (FE11 review)
  eventsByDay: { type: Map, required: true },
  lessons: { type: Array, required: true },
  drag: { type: Object, required: true },
  compact: { type: Boolean, default: false },
  selectedKey: { type: String, default: null },
});
const emit = defineEmits(['open-task', 'open-day', 'select-day']);
const { t, locale } = useI18n();

const weekdays = computed(() => weekdayNames(locale.value));
const cells = computed(() => monthCells(props.date, props.now).map((cell) => {
  const events = props.eventsByDay.get(cell.dateKey) ?? [];
  return { ...cell, events, lessons: cell.today ? lessonsOn(props.lessons, cell.date) : [] };
}));
const fullDate = (date) => new Intl.DateTimeFormat(intlLocale(locale.value), { weekday: 'long', day: 'numeric', month: 'long' }).format(date);
</script>

<template>
  <div class="cal-month" :class="{ 'cal-month--compact': compact }">
    <div class="cal-month__weekdays" aria-hidden="true">
      <span v-for="name in weekdays" :key="name">{{ name }}</span>
    </div>
    <div class="cal-month__grid">
      <template v-for="cell in cells" :key="cell.dateKey">
        <button
          v-if="compact"
          type="button"
          class="cal-month__cell"
          :class="{ 'is-outside': cell.outside, 'is-weekend': cell.weekend, 'is-today': cell.today, 'is-selected': cell.dateKey === selectedKey }"
          :aria-pressed="cell.dateKey === selectedKey ? 'true' : 'false'"
          :aria-label="t('calendar.dayLabel', { date: fullDate(cell.date), n: cell.events.length }, cell.events.length)"
          @click="emit('select-day', cell.date)"
        >
          <span class="cal-month__day num">{{ cell.day }}</span>
          <span class="cal-month__dots" aria-hidden="true">
            <span v-for="event in cell.events.slice(0, 3)" :key="event.id" class="cal-month__dot" :class="`tone-${event.tone}`" />
          </span>
        </button>
        <div
          v-else
          class="cal-month__cell"
          :class="{ 'is-outside': cell.outside, 'is-weekend': cell.weekend, 'is-today': cell.today, 'drag-over': drag.dragOverDate === cell.dateKey }"
          @dragover.prevent="drag.overDate(cell.dateKey)"
          @dragleave="drag.leaveDate(cell.dateKey)"
          @drop.prevent="drag.dropOnDate(cell.dateKey)"
        >
          <span class="cal-month__day num">{{ cell.day }}</span>
          <p v-for="lesson in cell.lessons" :key="`l${lesson.id}`" class="cal-month__lesson num">
            {{ [lesson.startTime, lesson.subject, lesson.className].filter(Boolean).join(' ') }}
          </p>
          <CalendarChip v-for="event in cell.events.slice(0, MAX_CHIPS)" :key="event.id" :event="event" :date-key="cell.dateKey"
            :drag="drag" @open="emit('open-task', $event)" />
          <button v-if="cell.events.length > MAX_CHIPS" type="button" class="cal-month__more" @click="emit('open-day', cell.date)">
            {{ t('calendar.more', { n: cell.events.length - MAX_CHIPS }) }}
          </button>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.cal-month { overflow: hidden; border: 1px solid var(--border); border-radius: var(--r-card); }
.cal-month__weekdays, .cal-month__grid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); }
.cal-month__weekdays { border-bottom: 1px solid var(--border); background: var(--bg-subtle); }
.cal-month__weekdays span { padding: var(--sp-2) var(--sp-3); color: var(--text-muted); font-size: var(--fs-xs); font-weight: 600; }
.cal-month__cell { display: flex; flex-direction: column; gap: 4px; min-width: 0; min-height: 112px; padding: var(--sp-2); border-right: 1px solid var(--border); border-bottom: 1px solid var(--border); background: var(--bg-sheet); }
.cal-month__cell:nth-child(7n) { border-right: 0; }
.cal-month__cell:nth-last-child(-n + 7) { border-bottom: 0; }
.cal-month__cell.is-weekend { background: var(--bg-subtle); }
.cal-month__cell.drag-over { background: var(--primary-subtle); box-shadow: inset 0 0 0 2px var(--primary); }
.cal-month__day { display: grid; place-items: center; width: 26px; height: 26px; margin: -2px 0 2px -2px; border-radius: var(--r-full); color: var(--text); font-size: var(--fs-sm); font-weight: 600; }
.is-outside .cal-month__day { color: var(--text-muted); font-weight: 400; }
.is-today .cal-month__day { background: var(--primary); color: var(--text-on-primary); }
.cal-month__lesson { display: flex; align-items: center; gap: 6px; margin: 0; overflow: hidden; color: var(--text-2); font-size: var(--fs-xs); white-space: nowrap; text-overflow: ellipsis; }
.cal-month__lesson::before { content: ''; width: 6px; height: 6px; flex: none; border-radius: 2px; background: var(--text-muted); }
.cal-month__more { align-self: flex-start; padding: 0 4px; border: 0; background: none; color: var(--primary-text); font: 600 var(--fs-xs) var(--font); cursor: pointer; }
.cal-month__more:focus-visible { outline: 2px solid var(--focus-ring); }

/* phones: day buttons with dots */
.cal-month--compact .cal-month__weekdays span { padding: var(--sp-2) 0; text-align: center; }
.cal-month--compact .cal-month__cell { align-items: center; gap: 2px; min-height: 52px; padding: 6px 0; border-top: 0; border-left: 0; color: inherit; font: inherit; cursor: pointer; }
.cal-month--compact .cal-month__day { margin: 0; }
.cal-month--compact .cal-month__cell:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: -2px; }
.cal-month--compact .cal-month__cell.is-selected:not(.is-today) .cal-month__day { box-shadow: inset 0 0 0 2px var(--primary); color: var(--primary-text); }
.cal-month__dots { display: flex; gap: 3px; height: 6px; }
.cal-month__dot { width: 6px; height: 6px; border-radius: var(--r-full); background: currentColor; }
.cal-month__dot.tone-done { color: var(--st-done); }
.cal-month__dot.tone-overdue { color: var(--st-overdue); }
.cal-month__dot.tone-review { color: var(--st-review); }
.cal-month__dot.tone-prio-low { color: var(--prio-low); }
.cal-month__dot.tone-prio-mid { color: var(--prio-mid); }
.cal-month__dot.tone-prio-high { color: var(--prio-high); }
.cal-month__dot.tone-prio-urgent { color: var(--prio-urgent); }
</style>
