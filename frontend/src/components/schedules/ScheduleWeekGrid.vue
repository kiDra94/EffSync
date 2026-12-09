<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { Plus } from '@lucide/vue';
import { timeOfDay } from '@/components/calendar/timetable';
import { weekdayNames } from '@/utils/calendar';

// #147 FE14: a timetable's lessons as a week (Monday to Friday, the weekend
// only when it has lessons): time, subject, room and teacher (#153 G4),
// read-only. day_of_week counts Monday as 1 (the DTO). #156 LE2 (decision
// P2): `editable` makes each lesson a button (`edit` with its slot) and gives
// every day a button to add one (`add` with the day, 1–7).
const props = defineProps({
  slots: { type: Array, default: () => [] },
  subjects: { type: Array, default: () => [] },
  rooms: { type: Array, default: () => [] },
  editable: { type: Boolean, default: false },
});
const emit = defineEmits(['edit', 'add']);
const { t, locale } = useI18n();

// one lookup per slot (FE14 review)
const subjectById = computed(() => new Map(props.subjects.map((s) => [s.subject_id, s])));
const roomById = computed(() => new Map(props.rooms.map((r) => [r.room_id, r])));
const subjectOf = (id) => subjectById.value.get(id);
const roomOf = (id) => roomById.value.get(id);
// Monday to Friday, up to Sunday when the weekend has lessons (day_of_week 1–7)
const days = computed(() => {
  const names = weekdayNames(locale.value, 'long');
  const count = Math.max(5, ...props.slots.map((slot) => Math.min(7, Number(slot.day_of_week) || 0)));
  return Array.from({ length: count }, (_, i) => ({
    number: i + 1,
    name: names[i],
    lessons: props.slots
      .filter((slot) => slot.day_of_week === i + 1)
      .map((slot) => {
        const subject = subjectOf(slot.subject_id);
        return {
          slot,
          id: slot.slot_id,
          start: timeOfDay(slot.start_time, '–'),
          end: timeOfDay(slot.end_time, '–'),
          subject: subject?.short_name || subject?.name || t('calendar.lesson'),
          subjectName: subject?.name ?? '',
          room: roomOf(slot.room_id)?.name ?? '',
          // a timetable is the class's plan, so it names every teacher, the
          // signed-in one too (FG1 review; only the own lessons leave it out)
          teacher: slot.teacher_name ?? '',
        };
      })
      .sort((a, b) => a.start.localeCompare(b.start)),
  }));
});
</script>

<template>
  <div class="week-grid" :style="{ '--days': days.length }">
    <section v-for="day in days" :key="day.name" class="week-grid__day" :aria-label="day.name">
      <h3>{{ day.name }}</h3>
      <ul v-if="day.lessons.length">
        <li v-for="lesson in day.lessons" :key="lesson.id" class="week-grid__lesson" :class="{ 'week-grid__lesson--edit': editable }" :title="lesson.subjectName">
          <component :is="editable ? 'button' : 'div'" :type="editable ? 'button' : undefined" class="week-grid__body" @click="editable && emit('edit', lesson.slot)">
            <span class="week-grid__time num">{{ lesson.start }}–{{ lesson.end }}</span>
            <span class="week-grid__subject">{{ lesson.subject }}</span>
            <span v-if="lesson.room" class="week-grid__room">{{ lesson.room }}</span>
            <span v-if="lesson.teacher" class="week-grid__teacher">{{ lesson.teacher }}</span>
          </component>
        </li>
      </ul>
      <p v-else-if="!editable" class="week-grid__free">{{ t('schedules.free') }}</p>
      <button v-if="editable" type="button" class="week-grid__add" data-test="add-lesson" :aria-label="t('lessons.addOn', { day: day.name })" @click="emit('add', day.number)">
        <Plus aria-hidden="true" />{{ t('lessons.add') }}
      </button>
    </section>
  </div>
</template>

<style scoped>
.week-grid { display: grid; grid-template-columns: repeat(var(--days), minmax(0, 1fr)); gap: var(--sp-2); }
.week-grid__day { display: grid; align-content: start; gap: var(--sp-2); min-width: 0; padding: var(--sp-3); border-radius: var(--r-card); background: var(--bg-subtle); }
.week-grid__day h3 { margin: 0; font-size: var(--fs-sm); font-weight: 650; }
.week-grid__day ul { display: grid; gap: var(--sp-2); margin: 0; padding: 0; list-style: none; }
.week-grid__lesson { border-left: 3px solid var(--primary); border-radius: 6px; background: var(--bg-sheet); font-size: var(--fs-xs); }
.week-grid__body { display: grid; gap: 1px; width: 100%; padding: var(--sp-2); border: 0; border-radius: 0 6px 6px 0; background: none; color: inherit; font: inherit; text-align: left; }
.week-grid__lesson--edit .week-grid__body { cursor: pointer; }
.week-grid__lesson--edit:hover { box-shadow: var(--shadow-1); }
.week-grid__body:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: 2px; }
.week-grid__add { display: inline-flex; align-items: center; justify-content: center; gap: 4px; padding: var(--sp-1) var(--sp-2); border: 1px dashed var(--border-strong); border-radius: 6px; background: none; color: var(--text-2); font: 600 var(--fs-xs) var(--font); cursor: pointer; }
.week-grid__add:hover { border-color: var(--primary); color: var(--primary-text); }
.week-grid__add:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: 2px; }
.week-grid__add svg { width: 14px; height: 14px; }
.week-grid__time { color: var(--text-muted); }
.week-grid__subject { color: var(--text); font-size: var(--fs-sm); font-weight: 650; overflow-wrap: anywhere; }
.week-grid__room { color: var(--text-2); }
.week-grid__teacher { color: var(--text-muted); overflow-wrap: anywhere; }
.week-grid__free { margin: 0; color: var(--text-muted); font-size: var(--fs-xs); }
@media (max-width: 760px) { .week-grid { grid-template-columns: minmax(0, 1fr); } }
</style>
