<script setup>
import { computed, reactive, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { Trash2 } from '@lucide/vue';
import { timeOfDay } from '@/components/calendar/timetable';
import { personName } from '@/components/documents/documentFiles';
import { useLessonSlotStore } from '@/stores/entities/lessonSlotStore';
import { weekdayNames } from '@/utils/calendar';
import { serverMessage } from '@/utils/serverMessage';
import UiButton from '@/components/ui/UiButton.vue';
import UiDialog from '@/components/ui/UiDialog.vue';
import UiField from '@/components/ui/UiField.vue';
import UiInput from '@/components/ui/UiInput.vue';
import UiSelect from '@/components/ui/UiSelect.vue';

// #156 LE2: one lesson of a timetable, added (`day` set) or changed (`lesson`
// set) and deleted after one question. Weekday, number and both times are
// required (decision P4); subject, room and teacher may stay empty. An overlap
// with another lesson of the day, or the same number, is refused here as the
// API does (decision P1); the server's message shows when it refuses anyway.
// Emits `saved` after a write, so the timetable reloads (decision P5).
const props = defineProps({
  scheduleId: { type: Number, required: true },
  lesson: { type: Object, default: null },
  day: { type: Number, default: 1 },
  // the timetable's lessons: the day's last one and the overlap check
  slots: { type: Array, default: () => [] },
  subjects: { type: Array, default: () => [] },
  rooms: { type: Array, default: () => [] },
  teachers: { type: Array, default: () => [] },
  // LE3 review: the teacher list couldn't be loaded
  teachersFailed: { type: Boolean, default: false },
});
const emit = defineEmits(['saved', 'close']);
const { t, locale } = useI18n();
const store = useLessonSlotStore();

// seconds after midnight of a form time ("08:50") or a stored one
// ("1970-01-01T08:50:30.000Z"); the seconds count, as on the server (LE2 review)
function secondsOf(value) {
  if (!value) return null;
  const [h, m, s = '0'] = (value.includes('T') ? value.split('T')[1] : value).split(':');
  const total = Number(h) * 3600 + Number(m) * 60 + (Number.parseInt(s, 10) || 0);
  return Number.isFinite(total) ? total : null;
}
const clock = (minutes) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
const timeOf = (value) => (value ? timeOfDay(value, '') : '');
const LESSON_MINUTES = 50;
const LAST_MINUTE = 23 * 60 + 59;

/** A new lesson starts where the day's last one ends (decision P2), before midnight. */
function nextOnDay(day) {
  const sameDay = props.slots.filter((s) => s.day_of_week === day);
  const number = Math.max(0, ...sameDay.map((s) => Number(s.lesson_number) || 0)) + 1;
  const ends = sameDay.map((s) => secondsOf(s.end_time)).filter((v) => v !== null);
  const start = Math.min(ends.length ? Math.ceil(Math.max(...ends) / 60) : 8 * 60, LAST_MINUTE);
  const end = Math.min(start + LESSON_MINUTES, LAST_MINUTE);
  return { lesson_number: number, start: clock(start), end: end > start ? clock(end) : '' };
}

let fresh = props.lesson ? null : nextOnDay(props.day);
const form = reactive({
  day_of_week: props.lesson ? props.lesson.day_of_week : props.day,
  // an older lesson may have no number (LE2 review)
  lesson_number: String(props.lesson ? (props.lesson.lesson_number ?? '') : fresh.lesson_number),
  start: props.lesson ? timeOf(props.lesson.start_time) : fresh.start,
  end: props.lesson ? timeOf(props.lesson.end_time) : fresh.end,
  subject_id: props.lesson?.subject_id ?? null,
  room_id: props.lesson?.room_id ?? null,
  teacher_id: props.lesson?.teacher_id ?? null,
});
const initial = { ...form };
// LE3 review: another weekday while adding gets that day's suggestion, unless
// number or times were already typed
watch(() => form.day_of_week, (day) => {
  if (props.lesson) return;
  const untouched = form.lesson_number === String(fresh.lesson_number) && form.start === fresh.start && form.end === fresh.end;
  fresh = nextOnDay(day);
  if (!untouched) return;
  form.lesson_number = String(fresh.lesson_number);
  form.start = fresh.start;
  form.end = fresh.end;
});
const errors = reactive({ number: '', times: '' });
const problem = ref('');
const busy = ref(false);
const confirming = ref(false);

const none = { value: null, label: '—' };
const dayOptions = computed(() => weekdayNames(locale.value, 'long').map((label, i) => ({ value: i + 1, label })));
const subjectOptions = computed(() => [none, ...props.subjects.map((s) => ({ value: s.subject_id, label: s.short_name ? `${s.short_name} · ${s.name}` : s.name }))]);
const roomOptions = computed(() => [none, ...props.rooms.map((r) => ({ value: r.room_id, label: r.name }))]);
// the lesson's own teacher stays an option, also when the list is missing
const teacherOptions = computed(() => {
  const options = props.teachers.map((p) => ({ value: p.user_id, label: personName(p) }));
  const own = props.lesson?.teacher_id;
  if (own && !options.some((o) => o.value === own)) options.push({ value: own, label: props.lesson.teacher_name || `#${own}` });
  return [none, ...options];
});

// an unchanged time keeps its stored value, seconds included (LE2 review)
const kept = (key) => props.lesson && form[key] === initial[key];
const storedTime = { start: 'start_time', end: 'end_time' };
const secondsIn = (key) => secondsOf(kept(key) ? props.lesson[storedTime[key]] : form[key]);

/** The other lesson of the day this one would collide with, as the API checks. */
function collision(number, start, end) {
  return props.slots.find((other) => {
    if (other.slot_id === props.lesson?.slot_id || other.day_of_week !== form.day_of_week) return false;
    if (other.lesson_number !== null && Number(other.lesson_number) === number) return true;
    const otherStart = secondsOf(other.start_time);
    const otherEnd = secondsOf(other.end_time);
    return otherStart !== null && otherEnd !== null && start < otherEnd && otherStart < end;
  });
}

/** The message for a collision; older lessons may lack a number or times. */
function overlapText(other) {
  const from = timeOf(other.start_time);
  const to = timeOf(other.end_time);
  if (other.lesson_number === null) return t('lessons.overlapAny', { from, to });
  return from && to ? t('lessons.overlap', { n: other.lesson_number, from, to }) : t('lessons.overlapNumber', { n: other.lesson_number });
}

const at = (value) => `1970-01-01T${value}:00.000Z`;

async function save() {
  // LE3 review: no save while the delete question is open
  if (confirming.value) return;
  problem.value = '';
  errors.number = '';
  errors.times = '';
  const number = Number(form.lesson_number);
  const full = {
    day_of_week: form.day_of_week,
    lesson_number: number,
    start_time: at(form.start),
    end_time: at(form.end),
    subject_id: form.subject_id,
    room_id: form.room_id,
    teacher_id: form.teacher_id,
  };
  // a change sends only what changed, so a new room isn't checked against
  // the times (the API's rule R1) and the stored seconds stay (LE2 review)
  const fields = { day_of_week: 'day_of_week', lesson_number: 'lesson_number', start_time: 'start', end_time: 'end', subject_id: 'subject_id', room_id: 'room_id', teacher_id: 'teacher_id' };
  const changes = props.lesson ? Object.fromEntries(Object.entries(full).filter(([key]) => form[fields[key]] !== initial[fields[key]])) : full;
  if (props.lesson && !Object.keys(changes).length) {
    emit('close');
    return;
  }
  // number and times are checked when the lesson is placed: always for a new
  // one, for a change only when it moves (LE3 review: an older lesson without
  // number or times can still get a new room)
  const placed = !props.lesson || ['day_of_week', 'lesson_number', 'start_time', 'end_time'].some((key) => key in changes);
  if (placed) {
    const start = secondsIn('start');
    const end = secondsIn('end');
    errors.number = form.lesson_number !== '' && Number.isInteger(number) && number >= 1 ? '' : t('lessons.numberNeeded');
    errors.times = start === null || end === null ? t('lessons.timesNeeded') : end <= start ? t('lessons.endBeforeStart') : '';
    if (errors.number || errors.times) return;
    const other = collision(number, start, end);
    if (other) {
      problem.value = overlapText(other);
      return;
    }
  }
  await run(() => (props.lesson ? store.edit(props.lesson.slot_id, changes) : store.add({ schedule_id: props.scheduleId, ...changes })), 'school.error.save');
}

const remove = () => run(() => store.remove(props.lesson.slot_id), 'school.error.delete');

async function run(work, fallbackKey) {
  if (busy.value) return;
  busy.value = true;
  problem.value = '';
  try {
    await work();
    emit('saved');
  } catch (error) {
    problem.value = serverMessage(error) || t(fallbackKey);
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <UiDialog :open="true" :title="lesson ? t('lessons.editTitle') : t('lessons.addTitle')" :close-on-backdrop="false" keep-on-field-escape @update:open="emit('close')">
    <form id="lesson-form" class="lesson-form" novalidate @submit.prevent="save">
      <div class="lesson-form__pair">
        <UiField v-slot="field" id="lesson-day" :label="t('lessons.weekday')">
          <UiSelect :id="field.id" v-model="form.day_of_week" :options="dayOptions" />
        </UiField>
        <UiField v-slot="field" id="lesson-number" :label="t('lessons.number')" :error="errors.number">
          <UiInput :id="field.id" v-model="form.lesson_number" type="number" min="1" step="1" :invalid="field.invalid" :described-by="field.describedBy" @input="errors.number = ''" />
        </UiField>
      </div>
      <div class="lesson-form__pair">
        <UiField v-slot="field" id="lesson-start" :label="t('lessons.start')">
          <UiInput :id="field.id" v-model="form.start" type="time" :invalid="Boolean(errors.times)" :described-by="errors.times ? 'lesson-end-error' : undefined" @input="errors.times = ''" />
        </UiField>
        <UiField v-slot="field" id="lesson-end" :label="t('lessons.end')" :error="errors.times">
          <UiInput :id="field.id" v-model="form.end" type="time" :invalid="field.invalid" :described-by="field.describedBy" @input="errors.times = ''" />
        </UiField>
      </div>
      <UiField v-slot="field" id="lesson-subject" :label="t('lessons.subject')">
        <UiSelect :id="field.id" v-model="form.subject_id" :options="subjectOptions" />
      </UiField>
      <div class="lesson-form__pair">
        <UiField v-slot="field" id="lesson-room" :label="t('lessons.room')">
          <UiSelect :id="field.id" v-model="form.room_id" :options="roomOptions" />
        </UiField>
        <UiField v-slot="field" id="lesson-teacher" :label="t('lessons.teacher')" :help="teachersFailed ? t('lessons.teachersFailed') : ''">
          <UiSelect :id="field.id" v-model="form.teacher_id" :options="teacherOptions" :described-by="field.describedBy" />
        </UiField>
      </div>
      <p v-if="problem" class="lesson-form__error" role="alert">{{ problem }}</p>
      <div v-if="confirming" class="lesson-form__confirm">
        <span>{{ t('lessons.deleteConfirm') }}</span>
        <UiButton size="sm" @click="confirming = false">{{ t('form.cancel') }}</UiButton>
        <UiButton size="sm" variant="danger" data-test="confirm-delete-lesson" :loading="busy" @click="remove">{{ t('school.delete') }}</UiButton>
      </div>
    </form>
    <template #footer>
      <UiButton v-if="lesson && !confirming" class="lesson-form__delete" variant="ghost" data-test="delete-lesson" @click="confirming = true">
        <template #icon><Trash2 aria-hidden="true" /></template>{{ t('lessons.delete') }}
      </UiButton>
      <UiButton @click="emit('close')">{{ t('form.cancel') }}</UiButton>
      <UiButton type="submit" form="lesson-form" variant="primary" :disabled="confirming" :loading="busy && !confirming">{{ t('form.save') }}</UiButton>
    </template>
  </UiDialog>
</template>

<style scoped>
.lesson-form { display: grid; gap: var(--sp-4); }
.lesson-form__pair { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--sp-3); }
.lesson-form__error { margin: 0; color: var(--st-overdue); font-size: var(--fs-sm); font-weight: 600; }
.lesson-form__confirm { display: flex; flex-wrap: wrap; align-items: center; gap: var(--sp-2); padding: var(--sp-2) var(--sp-3); border-radius: var(--r-control); background: var(--st-overdue-bg); color: var(--st-overdue); font-size: var(--fs-sm); font-weight: 600; }
.lesson-form__confirm span { flex: 1 1 auto; }
.lesson-form__delete { margin-right: auto; }
@media (max-width: 480px) { .lesson-form__pair { grid-template-columns: minmax(0, 1fr); } }
</style>
