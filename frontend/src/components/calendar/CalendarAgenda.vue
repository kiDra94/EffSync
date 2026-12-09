<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { intlLocale } from '@/i18n';
import CalendarChip from '@/components/calendar/CalendarChip.vue';

// #147 FE11: one day as a list on phones: its lessons (decision K8) and its
// tasks, earliest first; under the month and as the week and day views
const props = defineProps({
  date: { type: Date, required: true },
  dateKey: { type: String, required: true },
  events: { type: Array, required: true },
  lessons: { type: Array, required: true },
  today: { type: Boolean, default: false },
});
const emit = defineEmits(['open-task']);
const { t, locale } = useI18n();
const heading = computed(() => new Intl.DateTimeFormat(intlLocale(locale.value), { weekday: 'long', day: 'numeric', month: 'long' }).format(props.date));
</script>

<template>
  <section class="cal-agenda" :class="{ 'is-today': today }" :aria-label="heading">
    <h2>{{ heading }}</h2>
    <ul v-if="lessons.length || events.length" class="cal-agenda__list">
      <li v-for="lesson in lessons" :key="`l${lesson.id}`" class="cal-agenda__lesson">
        <span class="num">{{ lesson.startTime }}–{{ lesson.endTime }}</span>
        <span>{{ [lesson.subject, lesson.className].filter(Boolean).join(' ') || t('calendar.lesson') }}</span>
        <span v-if="lesson.room" class="cal-agenda__room">{{ lesson.room }}</span>
        <span v-if="lesson.teacher" class="cal-agenda__teacher">{{ lesson.teacher }}</span>
      </li>
      <li v-for="event in events" :key="event.id">
        <CalendarChip :event="event" :date-key="dateKey" show-time @open="emit('open-task', $event)" />
      </li>
    </ul>
    <p v-else class="cal-agenda__empty">{{ t('calendar.nothing') }}</p>
  </section>
</template>

<style scoped>
.cal-agenda { display: grid; gap: var(--sp-2); padding: var(--sp-3) var(--sp-4); border: 1px solid var(--border); border-radius: var(--r-card); background: var(--bg-sheet); }
.cal-agenda h2 { margin: 0; font-size: var(--fs-md); font-weight: 650; }
.cal-agenda.is-today h2 { color: var(--primary-text); }
.cal-agenda__list { display: grid; gap: 6px; margin: 0; padding: 0; list-style: none; }
.cal-agenda__list :deep(.cal-chip) { min-height: 36px; padding: 6px 10px; font-size: var(--fs-sm); }
.cal-agenda__lesson { display: flex; flex-wrap: wrap; gap: 4px var(--sp-3); padding: 6px 10px; border-left: 3px solid var(--border-strong); color: var(--text-2); font-size: var(--fs-sm); }
.cal-agenda__room,
.cal-agenda__teacher { color: var(--text-muted); }
.cal-agenda__empty { margin: 0; color: var(--text-muted); font-size: var(--fs-sm); }
</style>
