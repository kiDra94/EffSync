<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { intlLocale } from '@/i18n';
import { formatDateKey, weekdayIndex } from '@/composables/useCalendarUtils';
import { weekdayNames } from '@/utils/calendar';

// the year view (M28; #147 FE11): twelve small months with a dot on the days
// with tasks; a click opens the month
const props = defineProps({
  year: { type: Number, required: true },
  now: { type: Date, required: true },
  events: { type: Array, required: true },
});
const emit = defineEmits(['open-month']);
const { t, locale } = useI18n();
const weekdays = computed(() => weekdayNames(locale.value).map((name) => name.slice(0, 2)));

const months = computed(() => {
  const perDay = new Map();
  for (const event of props.events) perDay.set(event.dateKey, (perDay.get(event.dateKey) ?? 0) + 1);
  const today = formatDateKey(props.now);
  const monthName = new Intl.DateTimeFormat(intlLocale(locale.value), { month: 'long' });
  return Array.from({ length: 12 }, (_, index) => {
    const first = new Date(props.year, index, 1);
    const length = new Date(props.year, index + 1, 0).getDate();
    const days = Array.from({ length }, (_, i) => {
      const date = new Date(props.year, index, i + 1);
      const key = formatDateKey(date);
      return { key, day: i + 1, tasks: perDay.get(key) ?? 0, today: key === today, weekend: weekdayIndex(date) >= 5 };
    });
    return {
      index,
      name: monthName.format(first),
      offset: weekdayIndex(first),
      days,
      count: days.reduce((n, d) => n + d.tasks, 0),
      current: props.now.getFullYear() === props.year && props.now.getMonth() === index,
    };
  });
});
</script>

<template>
  <div class="cal-year">
    <!-- the name read out starts with the visible month (axe label-content-name-mismatch) -->
    <button v-for="month in months" :key="month.index" type="button" class="cal-year__month" :class="{ 'is-current': month.current }"
      @click="emit('open-month', month.index)">
      <span class="cal-year__name">
        <span>{{ month.name }}<span class="sr-only">{{ t('calendar.monthTasks', { n: month.count }, month.count) }}</span></span>
        <span v-if="month.count" class="cal-year__count num" aria-hidden="true">{{ month.count }}</span>
      </span>
      <span class="cal-year__grid" aria-hidden="true">
        <span v-for="name in weekdays" :key="name" class="cal-year__weekday">{{ name }}</span>
        <span v-for="day in month.days" :key="day.key" class="cal-year__day num"
          :class="{ 'has-task': day.tasks, 'is-today': day.today, 'is-weekend': day.weekend }"
          :style="day.day === 1 ? { gridColumnStart: month.offset + 1 } : undefined">{{ day.day }}</span>
      </span>
    </button>
  </div>
</template>

<style scoped>
.cal-year { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: var(--sp-3); }
.cal-year__month { display: grid; gap: var(--sp-2); padding: var(--sp-3); border: 1px solid var(--border); border-radius: var(--r-card); background: var(--bg-sheet); color: var(--text); font: inherit; text-align: left; cursor: pointer; }
.cal-year__month:hover { background: var(--bg-hover); }
.cal-year__month:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: 2px; }
.cal-year__month.is-current { border-color: var(--primary); box-shadow: inset 0 0 0 1px var(--primary); }
.cal-year__name { display: flex; align-items: center; justify-content: space-between; min-height: 22px; font-weight: 650; text-transform: capitalize; }
.cal-year__count { padding: 0 8px; line-height: 20px; border-radius: var(--r-full); background: var(--primary-subtle); color: var(--primary-text); font-size: var(--fs-xs); }
.cal-year__grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 2px; text-align: center; font-size: var(--fs-xs); }
.cal-year__weekday { color: var(--text-muted); font-weight: 600; }
.cal-year__day { position: relative; padding: 2px 0; border-radius: var(--r-full); color: var(--text-2); }
.cal-year__day.is-weekend { color: var(--text-muted); }
.cal-year__day.has-task { color: var(--primary-text); font-weight: 700; }
.cal-year__day.has-task::after { content: ''; position: absolute; left: 50%; bottom: -1px; width: 4px; height: 4px; margin-left: -2px; border-radius: var(--r-full); background: var(--primary); }
.cal-year__day.is-today { background: var(--primary); color: var(--text-on-primary); }
</style>
