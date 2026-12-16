<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useTaskStore } from '@/stores/entities/taskStore';
import { useAuthStore } from '@/stores/authStore';
import { useLessonSlotStore } from '@/stores/entities/lessonSlotStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { isMine } from '@/utils/tasks';
import { formatDateKey, getWeekDays, getWeekStart, setDateKeepingTime } from '@/composables/useCalendarUtils';
import { useCalendarDragDrop } from '@/composables/useCalendarDragDrop';
import { useMediaQuery, PHONE_QUERY } from '@/composables/useMediaQuery';
import { useNow } from '@/composables/useNow';
import { calendarEvent, calendarTitle, lessonsOn, myLessons } from '@/utils/calendar';
import { serverMessage, messageText } from '@/utils/serverMessage';
import { PRIORITIES } from '@/config/priorities';
import PriorityFlag from '@/components/ui/PriorityFlag.vue';
import UiButton from '@/components/ui/UiButton.vue';
import TaskForm from '@/components/tasks/TaskForm.vue';
import CalendarToolbar from '@/components/calendar/CalendarToolbar.vue';
import CalendarYearView from '@/components/calendar/CalendarYearView.vue';
import CalendarMonthView from '@/components/calendar/CalendarMonthView.vue';
import CalendarWeekView from '@/components/calendar/CalendarWeekView.vue';
import CalendarAgenda from '@/components/calendar/CalendarAgenda.vue';

// The calendar (T12, T60, FA-50/51): year, month, week and day views of the
// tasks by due date and the own lessons; tasks move by drag-and-drop (M28).
// #147 FE11 (frames 10-2, 13-2): the toolbar, chips by state or priority with
// icons, the legend; on phones dots and the selected day's agenda.
// Decisions K6 (completed tasks show), K7 (own lessons), K8 (month: lessons on
// today), K9 (a chip opens the form). M25 (Q19): data through stores.
const { t, locale } = useI18n();
const taskStore = useTaskStore();
const authStore = useAuthStore();
const lessonSlotStore = useLessonSlotStore();
// #147 FE16 (decision K15): what the user chose in the settings
const settingsStore = useSettingsStore();
const phone = useMediaQuery(PHONE_QUERY);
const now = useNow();

const currentDate = ref(new Date());
const selectedDate = ref(new Date());
const view = ref('month');
// the setting is the start; the toolbar's toggle changes this visit only
const showLessons = ref(settingsStore.calendar.calendar_show_lessons !== false);
// the settings may arrive after the calendar opened (a reload)
watch(() => settingsStore.calendar.calendar_show_lessons, (show) => { showLessons.value = show !== false; });
const loading = ref(false);
// { key } or { text } (messageText), and whether "load again" helps
const error = ref(null);
const selectedTask = ref(null);
// a save error, shown in the open form (FE11 review)
const formError = ref('');
// the raw slots; the lessons follow the signed-in user, whose own name they
// leave out (#153 FG1 review: computed, so a late user id still counts)
const slots = ref([]);
const lessons = computed(() => myLessons(slots.value, authStore.userId));

// straight from the store, so a save or a move shows at once (review M28)
const events = computed(() => taskStore.tasks
  .filter((task) => task.deadline && !Number.isNaN(new Date(task.deadline).getTime()))
  .filter((task) => !settingsStore.calendar.calendar_hide_completed || task.status !== 'COMPLETED')
  .filter((task) => !settingsStore.calendar.calendar_only_mine || isMine(task, authStore.userId))
  .map((task) => calendarEvent(task, now.value, authStore.userId, String(authStore.userRole || '').toLowerCase(), taskStore.tasks))
  .sort((a, b) => a.at - b.at));
// built once per change, not filtered per day cell (FE11 review)
const eventsByDay = computed(() => {
  const map = new Map();
  for (const event of events.value) map.set(event.dateKey, [...(map.get(event.dateKey) ?? []), event]);
  return map;
});
const eventsOn = (dateKey) => eventsByDay.value.get(dateKey) ?? [];
const lessonsFor = (date) => (showLessons.value ? lessonsOn(lessons.value, date) : []);

const title = computed(() => calendarTitle(view.value, currentDate.value, locale.value));
const days = computed(() => {
  const list = view.value === 'day'
    ? [{ date: currentDate.value, dateKey: formatDateKey(currentDate.value), isToday: formatDateKey(currentDate.value) === formatDateKey(now.value) }]
    : getWeekDays(getWeekStart(currentDate.value));
  return list.map((day) => ({ date: day.date, dateKey: day.dateKey, today: day.isToday, events: eventsOn(day.dateKey), lessons: lessonsFor(day.date) }));
});
const selected = computed(() => {
  const dateKey = formatDateKey(selectedDate.value);
  return { date: selectedDate.value, dateKey, today: dateKey === formatDateKey(now.value), events: eventsOn(dateKey), lessons: lessonsFor(selectedDate.value) };
});

async function load() {
  loading.value = true;
  error.value = null;
  // the tasks and the lessons fail apart: without lessons the tasks still show (FE11 review)
  const [tasks, lessonSlots] = await Promise.allSettled([taskStore.getTasks(), lessonSlotStore.fetchMine()]);
  slots.value = lessonSlots.status === 'fulfilled' ? lessonSlots.value : [];
  if (tasks.status === 'rejected') error.value = { key: 'calendar.loadError', retry: true };
  else if (lessonSlots.status === 'rejected') error.value = { key: 'calendar.lessonsError', retry: true };
  loading.value = false;
}
onMounted(load);

// one step back or forward in the current view
function shift(direction) {
  const d = currentDate.value;
  if (view.value === 'year') currentDate.value = new Date(d.getFullYear() + direction, d.getMonth(), 1);
  else if (view.value === 'month') currentDate.value = new Date(d.getFullYear(), d.getMonth() + direction, 1);
  else currentDate.value = new Date(d.getFullYear(), d.getMonth(), d.getDate() + direction * (view.value === 'week' ? 7 : 1));
  // on phones the agenda follows: the first of the month, or today in it
  const today = now.value;
  const sameMonth = currentDate.value.getFullYear() === today.getFullYear() && currentDate.value.getMonth() === today.getMonth();
  selectedDate.value = view.value === 'month' && sameMonth ? today : currentDate.value;
}
function goToToday() {
  currentDate.value = new Date(now.value);
  selectedDate.value = new Date(now.value);
}
// the phone agenda follows the opened month or day (FE11 review)
function openMonth(monthIndex) {
  currentDate.value = new Date(currentDate.value.getFullYear(), monthIndex, 1);
  const today = now.value;
  selectedDate.value = today.getFullYear() === currentDate.value.getFullYear() && today.getMonth() === monthIndex ? today : currentDate.value;
  view.value = 'month';
}
function openDay(date) {
  currentDate.value = date;
  selectedDate.value = date;
  view.value = 'day';
}

function moveError(err) {
  const status = err?.response?.status;
  if (status === 403) return { key: 'calendar.moveForbidden' };
  if (status === 404) return { key: 'calendar.moveNotFound' };
  const reason = serverMessage(err);
  return reason ? { text: t('calendar.moveFailedBecause', { reason }) } : { key: 'calendar.moveFailed' };
}

/** A dropped task gets the target day as deadline, at its old time. */
async function moveTask(id, sourceDateKey, targetDateKey) {
  const task = taskStore.tasks.find((item) => String(item.task_id ?? item.id) === String(id));
  // Feature #27: a locked task stays where it is, a graded submission except
  // for its creator (ids compared as text, FE11 review)
  if (task?.is_locked || (task?.is_student_submission_locked && String(task.created_by) !== String(authStore.userId))) {
    error.value = { key: 'calendar.moveLocked' };
    return;
  }
  try {
    const sourceDeadline = task?.deadline || `${sourceDateKey}T08:00:00`;
    // moveDeadline updates the store's task, so every view follows at once
    await taskStore.moveDeadline(Number(task?.task_id ?? id), setDateKeepingTime(sourceDeadline, targetDateKey));
    await taskStore.getTasks();
  } catch (err) {
    error.value = moveError(err);
  }
}
const drag = reactive(useCalendarDragDrop({ onMove: moveTask }));

const openTask = (event) => {
  formError.value = '';
  selectedTask.value = taskStore.tasks.find((task) => String(task.task_id ?? task.id) === String(event.id)) ?? null;
};
const closeForm = () => { selectedTask.value = null; formError.value = ''; };
async function handleSave(taskData) {
  try {
    if (taskData.task_id) await taskStore.editTask(taskData.task_id, taskData);
    else await taskStore.addTask(taskData);
    closeForm();
  } catch (err) {
    formError.value = serverMessage(err) ?? t('calendar.saveError');
  }
}
async function handleSaveWithSubtasks({ taskData, subtasks }) {
  try {
    await taskStore.editTaskWithSubtasks(taskData.task_id, taskData, subtasks);
    closeForm();
  } catch (err) {
    formError.value = serverMessage(err) ?? t('calendar.saveError');
  }
}
</script>

<template>
  <div class="cal">
    <CalendarToolbar v-model:view="view" v-model:show-lessons="showLessons" :title="title" :drag="drag"
      @today="goToToday" @prev="shift(-1)" @next="shift(1)" />

    <div v-if="error" class="cal-error" role="alert">
      <span>{{ messageText(error, t) }}</span>
      <UiButton size="sm" @click="error.retry ? load() : (error = null)">{{ error.retry ? t('calendar.retry') : t('common.close') }}</UiButton>
    </div>
    <p v-if="loading" class="cal__loading" role="status">{{ t('calendar.loading') }}</p>

    <CalendarYearView v-if="view === 'year'" :year="currentDate.getFullYear()" :now="now" :events="events" @open-month="openMonth" />
    <template v-else-if="view === 'month'">
      <CalendarMonthView :date="currentDate" :now="now" :events-by-day="eventsByDay" :lessons="showLessons ? lessons : []" :drag="drag"
        :compact="phone" :selected-key="selected.dateKey" @open-task="openTask" @open-day="openDay" @select-day="selectedDate = $event" />
      <CalendarAgenda v-if="phone" v-bind="selected" @open-task="openTask" />
    </template>
    <div v-else-if="phone" class="cal__agendas">
      <CalendarAgenda v-for="day in days" :key="day.dateKey" v-bind="day" @open-task="openTask" />
    </div>
    <CalendarWeekView v-else :days="days" :drag="drag" :day-start="settingsStore.calendar.calendar_day_start" @open-task="openTask" />

    <div v-if="view !== 'year'" class="cal-legend">
      <PriorityFlag v-for="priority in [...PRIORITIES].reverse()" :key="priority.id" :priority="priority.id" />
      <span v-if="!phone" class="cal-legend__hint">{{ t('calendar.dragHint') }}</span>
    </div>

    <!-- decision K9: the form with the comments and remarks (FE10 `thread`) -->
    <TaskForm v-if="selectedTask" thread :task="selectedTask" :server-error="formError" @save="handleSave" @save-with-subtasks="handleSaveWithSubtasks" @close="closeForm" />
  </div>
</template>

<style scoped>
.cal { display: grid; gap: var(--sp-4); min-width: 0; color: var(--text); }
.cal__loading { margin: 0; color: var(--text-muted); font-size: var(--fs-sm); }
.cal-error { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--sp-2); padding: var(--sp-2) var(--sp-3); border-radius: var(--r-control); background: var(--st-overdue-bg); color: var(--st-overdue); font-size: var(--fs-sm); font-weight: 600; }
.cal__agendas { display: grid; gap: var(--sp-3); }
.cal-legend { display: flex; flex-wrap: wrap; align-items: center; gap: var(--sp-2) var(--sp-4); font-size: var(--fs-sm); }
.cal-legend__hint { color: var(--text-muted); font-size: var(--fs-xs); }
</style>
