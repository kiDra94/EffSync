<script setup>
import { computed, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute } from 'vue-router';
import { ArrowLeft, CalendarRange, Check, ListPlus, Pencil, Plus, Search, Trash2 } from '@lucide/vue';
import { useCrudDialogs } from '@/composables/useCrudDialogs';
import { formatDateKey } from '@/composables/useCalendarUtils';
import RowActions from '@/components/school/RowActions.vue';
import { useAuthStore } from '@/stores/authStore';
import { useClassStore, useRoomStore, useScheduleStore, useSubjectStore } from '@/stores/entities/schoolStores';
import { messageText } from '@/utils/serverMessage';
import { formatDay } from '@/components/documents/documentFiles';
import UiButton from '@/components/ui/UiButton.vue';
import UiEmptyState from '@/components/ui/UiEmptyState.vue';
import UiNameConfirmDialog from '@/components/ui/UiNameConfirmDialog.vue';
import ScheduleForm from '@/components/schedules/ScheduleForm.vue';
import ScheduleWeekGrid from '@/components/schedules/ScheduleWeekGrid.vue';
import LessonSlotDialog from '@/components/schedules/LessonSlotDialog.vue';
import '@/components/ui/ui-control.css';

// The timetables (GOALS.md M36, decision D1: from the API). Everyone reads
// them; admins, superusers and directors manage them. #147 FE14: cards, the
// detail with the week grid of its lessons, both languages, errors in the
// dialogs, deleting after typing the name. ?today=true opens the current one.
// #156 LE2: managers switch the detail into edit mode and add, change and
// delete its lessons in a dialog (decisions P2–P5).
const { t, locale } = useI18n();
const authStore = useAuthStore();
const route = useRoute();
const scheduleStore = useScheduleStore();
const subjectStore = useSubjectStore();
const roomStore = useRoomStore();
const classStore = useClassStore();

const query = ref('');
const opened = ref(null);
const editingLessons = ref(false);
// the lesson dialog: { slot } to change one, { day } to add one
const lessonDialog = ref(null);
let teachersLoaded = false;
const teachersFailed = ref(false);
// LE3 review: a reload after a write that failed shows, so nobody edits old data
const reloadFailed = ref(false);

const crud = useCrudDialogs({
  t,
  error: () => scheduleStore.error,
  save: ({ schedule_id, ...data }) => (schedule_id ? scheduleStore.edit(schedule_id, data) : scheduleStore.add(data)),
  // e.g. 400: the timetable still has lessons
  remove: (schedule) => scheduleStore.remove(schedule.schedule_id),
  onRemoved: (schedule) => { if (opened.value === schedule.schedule_id) opened.value = null; },
});
const { editing, deleting, busy, formError, deleteError, loadFailed } = crud;

const canManage = computed(() => ['admin', 'superuser', 'director'].includes(String(authStore.userRole || '').toLowerCase()));
const day = (value) => formatDay(value, locale.value) || '–';
// today in local time, as the dates are days (FE14 review: not the UTC date)
const isCurrent = (schedule) => {
  const today = formatDateKey(new Date());
  return Boolean(schedule.valid_from && schedule.valid_to) && String(schedule.valid_from).slice(0, 10) <= today && today <= String(schedule.valid_to).slice(0, 10);
};
const shown = computed(() => {
  const q = query.value.trim().toLowerCase();
  return q ? scheduleStore.items.filter((s) => String(s.name ?? '').toLowerCase().includes(q)) : scheduleStore.items;
});
const current = computed(() => (opened.value ? scheduleStore.items.find((s) => s.schedule_id === opened.value) ?? null : null));

const load = () => crud.load(() => scheduleStore.load());
async function open(schedule) {
  opened.value = schedule.schedule_id;
  editingLessons.value = false;
  reloadFailed.value = false;
  // the names of the lessons' subjects and rooms, once; without them the grid says "Unterricht"
  await Promise.allSettled([subjectStore.items.length || subjectStore.load(), roomStore.items.length || roomStore.load()]);
}
// the teachers for the dialog, once (decision P3: the class form's list);
// without them the teacher stays "—"
async function toggleLessonEditing() {
  editingLessons.value = !editingLessons.value;
  if (editingLessons.value && !teachersLoaded) {
    teachersLoaded = true;
    try {
      await classStore.loadAssignable();
      teachersFailed.value = false;
    } catch {
      teachersLoaded = false;
      teachersFailed.value = true;
    }
  }
}
// the list carries the lessons with their teachers' names (decision P5)
async function reloadLessons() {
  try {
    await scheduleStore.load();
    reloadFailed.value = false;
  } catch {
    reloadFailed.value = true;
  }
}
async function lessonSaved() {
  lessonDialog.value = null;
  await reloadLessons();
}
function close() {
  opened.value = null;
  reloadFailed.value = false;
  editingLessons.value = false;
}

onMounted(async () => {
  await load();
  if (route.query.today === 'true') {
    const active = scheduleStore.items.find(isCurrent);
    if (active) open(active);
  }
});
</script>

<template>
  <div class="schedules">
    <template v-if="current">
      <button type="button" class="schedules__back" @click="close"><ArrowLeft aria-hidden="true" />{{ t('schedules.title') }}</button>
      <header class="schedules__head">
        <div>
          <h1>{{ current.name }}</h1>
          <p class="schedules__sub num">{{ t('classes.validRange', { from: day(current.valid_from), to: day(current.valid_to) }) }}
            <span v-if="isCurrent(current)" class="schedules__badge">{{ t('schedules.current') }}</span></p>
        </div>
        <span v-if="canManage" class="schedules__actions">
          <UiButton :variant="editingLessons ? 'primary' : 'tonal'" data-test="edit-lessons" :aria-pressed="editingLessons" @click="toggleLessonEditing">
            <template #icon><Check v-if="editingLessons" aria-hidden="true" /><ListPlus v-else aria-hidden="true" /></template>{{ editingLessons ? t('lessons.done') : t('lessons.editMode') }}
          </UiButton>
          <UiButton @click="crud.openForm(current)"><template #icon><Pencil aria-hidden="true" /></template>{{ t('school.edit') }}</UiButton>
          <UiButton variant="danger" @click="crud.askDelete(current)"><template #icon><Trash2 aria-hidden="true" /></template>{{ t('school.delete') }}</UiButton>
        </span>
      </header>
      <div v-if="reloadFailed" class="schedules__error" role="alert">
        <span>{{ t('lessons.reloadFailed') }}</span>
        <UiButton size="sm" data-test="reload-lessons" @click="reloadLessons">{{ t('common.retry') }}</UiButton>
      </div>
      <p class="schedules__facts">{{ t('schedules.counts', { classes: current.classes?.length ?? 0, lessons: current.lesson_slots?.length ?? 0 }) }}</p>
      <ScheduleWeekGrid v-if="current.lesson_slots?.length || editingLessons" :slots="current.lesson_slots ?? []" :subjects="subjectStore.items" :rooms="roomStore.items"
        :editable="editingLessons" @edit="lessonDialog = { slot: $event }" @add="lessonDialog = { day: $event }" />
      <UiEmptyState v-else :icon="CalendarRange" :title="t('schedules.noLessonsTitle')" :text="canManage ? t('schedules.noLessonsManage') : t('schedules.noLessonsRead')">
        <UiButton v-if="canManage" variant="primary" data-test="edit-lessons" @click="toggleLessonEditing"><template #icon><ListPlus aria-hidden="true" /></template>{{ t('lessons.editMode') }}</UiButton>
      </UiEmptyState>
    </template>

    <template v-else>
      <header class="schedules__head">
        <div>
          <h1>{{ t('schedules.title') }}</h1>
          <p class="schedules__sub">{{ canManage ? t('schedules.subAdmin') : t('schedules.subRead') }}</p>
        </div>
        <UiButton v-if="canManage" variant="primary" data-test="new-schedule" @click="crud.openForm()"><template #icon><Plus aria-hidden="true" /></template>{{ t('schedules.newTitle') }}</UiButton>
      </header>

      <div v-if="loadFailed" class="schedules__error" role="alert">
        <span>{{ messageText(scheduleStore.error, t) || t('school.error.load') }}</span>
        <UiButton size="sm" data-test="retry" @click="load">{{ t('common.retry') }}</UiButton>
      </div>

      <label v-if="scheduleStore.items.length" class="schedules__search">
        <Search aria-hidden="true" />
        <span class="visually-hidden">{{ t('schedules.search') }}</span>
        <input v-model="query" type="search" class="ui-control" :placeholder="t('schedules.search')" />
      </label>

      <p v-if="scheduleStore.loading && !scheduleStore.items.length" class="schedules__state" role="status">{{ t('school.loading') }}</p>
      <UiEmptyState v-else-if="!scheduleStore.items.length && !loadFailed" :icon="CalendarRange" :title="t('schedules.emptyTitle')"
        :text="canManage ? t('schedules.emptyAdmin') : t('schedules.emptyRead')" />
      <p v-else-if="scheduleStore.items.length && !shown.length" class="schedules__state">{{ t('school.noMatch') }}</p>
      <ul v-else-if="shown.length" class="schedules__grid">
        <li v-for="schedule in shown" :key="schedule.schedule_id" class="schedule-card">
          <button type="button" class="schedule-card__open" @click="open(schedule)">
            <span class="schedule-card__name">{{ schedule.name }}</span>
            <span class="schedule-card__range num">{{ day(schedule.valid_from) }} – {{ day(schedule.valid_to) }}</span>
            <span class="schedule-card__counts">
              <span v-if="isCurrent(schedule)" class="schedules__badge">{{ t('schedules.current') }}</span>
              {{ t('schedules.classCount', { n: schedule.classes?.length ?? 0 }, schedule.classes?.length ?? 0) }}
            </span>
          </button>
          <RowActions v-if="canManage" class="schedule-card__actions" :name="schedule.name ?? ''" @edit="crud.openForm(schedule)" @delete="crud.askDelete(schedule)" />
        </li>
      </ul>
    </template>

    <LessonSlotDialog v-if="lessonDialog && current" :schedule-id="current.schedule_id" :lesson="lessonDialog.slot ?? null" :day="lessonDialog.day ?? 1"
      :slots="current.lesson_slots ?? []" :subjects="subjectStore.items" :rooms="roomStore.items" :teachers="classStore.assignable.teachers" :teachers-failed="teachersFailed"
      @saved="lessonSaved" @close="lessonDialog = null" />
    <ScheduleForm v-if="editing" :schedule="editing.schedule_id ? editing : null" :saving="busy" :server-error="formError" @save="crud.submit" @close="editing = null" />
    <UiNameConfirmDialog v-if="deleting" :title="t('schedules.deleteTitle')" :text="t('schedules.deleteText')" :name="deleting.name ?? ''"
      :busy="busy" :error="deleteError" @confirm="crud.confirmDelete" @close="deleting = null" />
  </div>
</template>

<style scoped>
.schedules { display: grid; gap: var(--sp-4); min-width: 0; color: var(--text); }
.schedules__back { display: inline-flex; align-items: center; gap: 6px; justify-self: start; padding: 0; border: 0; background: none; color: var(--text-2); font: 600 var(--fs-sm) var(--font); cursor: pointer; }
.schedules__back:hover { color: var(--text); }
.schedules__back:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: 2px; border-radius: 4px; }
.schedules__back svg { width: 16px; height: 16px; }
.schedules__head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--sp-3); }
.schedules__head h1 { margin: 0; font-size: var(--fs-2xl); font-weight: 650; }
.schedules__sub { display: flex; flex-wrap: wrap; align-items: center; gap: var(--sp-2); margin: 2px 0 0; color: var(--text-muted); }
.schedules__actions { display: flex; flex-wrap: wrap; gap: var(--sp-2); }
.schedules__facts { margin: 0; color: var(--text-2); font-size: var(--fs-sm); }
.schedules__badge { padding: 1px 8px; border-radius: var(--r-full); background: var(--st-done-bg); color: var(--st-done); font-size: var(--fs-xs); font-weight: 650; }
.schedules__error { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--sp-2); padding: var(--sp-2) var(--sp-3); border-radius: var(--r-control); background: var(--st-overdue-bg); color: var(--st-overdue); font-weight: 600; }
.schedules__search { position: relative; display: block; max-width: 420px; }
.schedules__search svg { position: absolute; top: 50%; left: 12px; width: 16px; height: 16px; color: var(--text-muted); transform: translateY(-50%); pointer-events: none; }
.schedules__search input { padding-left: 36px; }
.schedules__state { margin: 0; color: var(--text-muted); }
.schedules__grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: var(--sp-3); margin: 0; padding: 0; list-style: none; }
.schedule-card { position: relative; border: 1px solid var(--border); border-radius: var(--r-card); background: var(--bg-sheet); }
.schedule-card:hover { border-color: var(--border-strong); box-shadow: var(--shadow-1); }
.schedule-card__open { display: grid; gap: 4px; width: 100%; padding: var(--sp-4); padding-right: 88px; border: 0; border-radius: var(--r-card); background: none; color: var(--text); font: inherit; text-align: left; cursor: pointer; }
.schedule-card__open:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: 2px; }
.schedule-card__name { font-size: var(--fs-lg); font-weight: 700; }
.schedule-card__range { color: var(--text-muted); font-size: var(--fs-sm); }
.schedule-card__counts { display: flex; flex-wrap: wrap; align-items: center; gap: var(--sp-2); color: var(--text-2); font-size: var(--fs-sm); }
.schedule-card__actions { position: absolute; top: var(--sp-2); right: var(--sp-2); }
</style>
