<script setup>
import { useI18n } from 'vue-i18n';
import { lessonStyle } from '@/components/calendar/timetable';

// the lessons of one day over the time grid (M28, week and day view);
// #147 FE11: plain rows with subject, class and room (decision K7), and the
// teacher (#153 G4)
defineProps({
  lessons: { type: Array, required: true },
});
const { t } = useI18n();
const name = (lesson) => [lesson.subject, lesson.className].filter(Boolean).join(' ') || t('calendar.lesson');
</script>

<template>
  <div class="cal-lessons">
    <div v-for="lesson in lessons" :key="lesson.id" class="cal-lesson" :style="lessonStyle(lesson)" :title="[name(lesson), lesson.room, lesson.teacher].filter(Boolean).join(', ')">
      <span class="cal-lesson__name">{{ name(lesson) }}</span>
      <span class="cal-lesson__meta num">{{ lesson.startTime }}–{{ lesson.endTime }}<template v-if="lesson.room"> · {{ lesson.room }}</template><template v-if="lesson.teacher"> · {{ lesson.teacher }}</template></span>
    </div>
  </div>
</template>

<style scoped>
.cal-lessons { position: absolute; inset: 0; pointer-events: none; }
.cal-lesson { position: absolute; left: 4px; right: 4px; display: grid; align-content: start; gap: 1px; overflow: hidden; padding: 3px 6px; border-left: 3px solid var(--text-muted); border-radius: 4px; background: var(--bg-subtle); color: var(--text-2); font-size: var(--fs-xs); pointer-events: auto; }
.cal-lesson__name { overflow: hidden; color: var(--text); font-weight: 600; white-space: nowrap; text-overflow: ellipsis; }
.cal-lesson__meta { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
</style>
