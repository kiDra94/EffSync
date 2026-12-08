<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { weekdayNames } from '@/utils/calendar';
import { weekdayIndex } from '@/composables/useCalendarUtils';
import CalendarLessonsLayer from '@/components/calendar/CalendarLessonsLayer.vue';
import CalendarTaskList from '@/components/calendar/CalendarTaskList.vue';
import { TIME_SLOTS, SLOT_HEIGHT_PX, scrollToDefaultTime } from '@/components/calendar/timetable';

// the week and the day view (M28; #147 FE11: one grid for one or seven days):
// the days with their tasks in sight above the time grid of the lessons; a
// task is dragged onto another day (in the day view onto the toolbar's arrows)
const props = defineProps({
  // [{ date, dateKey, today, events, lessons }]
  days: { type: Array, required: true },
  drag: { type: Object, required: true },
  // the hour the grid opens at (#147 FE16, decision K15)
  dayStart: { type: Number, default: 7 },
});
const emit = defineEmits(['open-task']);
const { t, locale } = useI18n();
const names = computed(() => weekdayNames(locale.value));
const timetable = ref(null);
const hours = TIME_SLOTS.filter((time) => time.endsWith(':00'));

onMounted(() => scrollToDefaultTime(timetable.value, props.dayStart));
// the settings may arrive after the grid (a reload on the week view; FE16 review)
watch(() => props.dayStart, (hour) => scrollToDefaultTime(timetable.value, hour));
</script>

<template>
  <div class="cal-week" :style="{ '--days': days.length, '--hour': `${2 * SLOT_HEIGHT_PX}px` }">
    <div class="cal-week__top">
      <span class="cal-week__corner" aria-hidden="true" />
      <div v-for="day in days" :key="day.dateKey" class="cal-week__head" :class="{ 'is-today': day.today }">
        <span class="cal-week__name">{{ names[weekdayIndex(day.date)] }}</span>
        <span class="cal-week__date num">{{ day.date.getDate() }}</span>
      </div>
      <span class="cal-week__label">{{ t('calendar.tasks') }}</span>
      <CalendarTaskList v-for="day in days" :key="`t${day.dateKey}`" :date-key="day.dateKey" :events="day.events" :drag="drag"
        @open-task="emit('open-task', $event)" />
    </div>
    <!-- scrolls, so it takes the focus (keyboard users scroll it with the arrows) -->
    <div ref="timetable" class="cal-week__scroll" tabindex="0" role="region" :aria-label="t('calendar.timeGrid')">
      <div class="cal-grid">
        <div class="cal-grid__times" aria-hidden="true">
          <span v-for="hour in hours" :key="hour" class="num">{{ hour }}</span>
        </div>
        <div v-for="day in days" :key="`g${day.dateKey}`" class="cal-grid__day" :class="{ 'is-today': day.today }">
          <CalendarLessonsLayer :lessons="day.lessons" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.cal-week { overflow: hidden; border: 1px solid var(--border); border-radius: var(--r-card); background: var(--bg-sheet); }
.cal-week__top, .cal-grid { display: grid; grid-template-columns: 56px repeat(var(--days), minmax(0, 1fr)); }
.cal-week__top { border-bottom: 1px solid var(--border); }
.cal-week__corner, .cal-week__head { border-bottom: 1px solid var(--border); background: var(--bg-subtle); }
.cal-week__head { display: flex; align-items: center; gap: var(--sp-2); padding: var(--sp-2) var(--sp-3); }
.cal-week__name { color: var(--text-muted); font-size: var(--fs-xs); font-weight: 600; }
.cal-week__date { display: grid; place-items: center; width: 28px; height: 28px; border-radius: var(--r-full); font-weight: 650; }
.cal-week__head.is-today .cal-week__date { background: var(--primary); color: var(--text-on-primary); }
.cal-week__label { align-self: center; padding: 0 var(--sp-2); color: var(--text-muted); font-size: var(--fs-xs); }
.cal-week__scroll { max-height: 560px; overflow-y: auto; }
.cal-week__scroll:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: -2px; }
.cal-grid__times { display: grid; grid-auto-rows: var(--hour); }
.cal-grid__times span { padding: 0 var(--sp-2); color: var(--text-muted); font-size: var(--fs-xs); transform: translateY(-0.6em); }
.cal-grid__times span:first-child { transform: none; }
.cal-grid__day { position: relative; height: calc(24 * var(--hour)); border-left: 1px solid var(--border);
  background: repeating-linear-gradient(to bottom, transparent 0, transparent calc(var(--hour) - 1px), var(--border) calc(var(--hour) - 1px), var(--border) var(--hour)); }
.cal-grid__day.is-today { background-color: color-mix(in srgb, var(--primary) 4%, var(--bg-sheet)); }
</style>
