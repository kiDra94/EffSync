<script setup>
import { computed, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';
import { Plus, Search, UsersRound } from '@lucide/vue';
import { useAuthStore } from '@/stores/authStore';
import { useClassStore, useDepartmentStore, useScheduleStore } from '@/stores/entities/schoolStores';
import { messageText } from '@/utils/serverMessage';
import { useCrudDialogs } from '@/composables/useCrudDialogs';
import RowActions from '@/components/school/RowActions.vue';
import { personName } from '@/components/documents/documentFiles';
import UiButton from '@/components/ui/UiButton.vue';
import UiEmptyState from '@/components/ui/UiEmptyState.vue';
import UiNameConfirmDialog from '@/components/ui/UiNameConfirmDialog.vue';
import ClassForm from '@/components/classes/ClassForm.vue';
import '@/components/ui/ui-control.css';

// The classes (UC-20, GOALS.md M36, decision D1: from the API). Admins and
// superusers create, edit and delete them (manage_classes); teachers open a
// class to change its members. #147 FE14: cards, both languages, errors in
// the dialogs, deleting after typing the name.
const { t } = useI18n();
const authStore = useAuthStore();
const router = useRouter();
const classStore = useClassStore();
const departmentStore = useDepartmentStore();
const scheduleStore = useScheduleStore();

const crud = useCrudDialogs({
  t,
  error: () => classStore.catalog.error,
  save: ({ class_id, ...data }) => (class_id ? classStore.catalog.edit(class_id, data) : classStore.catalog.add(data)),
  remove: (cls) => classStore.catalog.remove(cls.class_id),
});
const { editing, deleting, busy, formError, deleteError, loadFailed } = crud;
const query = ref('');

const canManage = computed(() => authStore.isAdmin);
const classes = computed(() => classStore.catalog.items);
const shown = computed(() => {
  const q = query.value.trim().toLowerCase();
  return q ? classes.value.filter((cls) => String(cls.name ?? '').toLowerCase().includes(q)) : classes.value;
});

const load = () => crud.load(() => classStore.catalog.load());
onMounted(load);

async function openForm(cls = {}) {
  if (!canManage.value) return;
  // the choices; one that fails leaves its select with "Keine" only
  await Promise.allSettled([departmentStore.load(), scheduleStore.load(), classStore.loadAssignable()]);
  crud.openForm(cls);
}
</script>

<template>
  <div class="classes ds">
    <header class="classes__head">
      <div>
        <h1>{{ t('classes.title') }}</h1>
        <p class="classes__sub">{{ canManage ? t('classes.subAdmin') : t('classes.subTeacher') }}</p>
      </div>
      <UiButton v-if="canManage" variant="primary" data-test="new-class" @click="openForm()"><template #icon><Plus aria-hidden="true" /></template>{{ t('classes.newTitle') }}</UiButton>
    </header>

    <div v-if="loadFailed" class="classes__error" role="alert">
      <span>{{ messageText(classStore.catalog.error, t) || t('school.error.load') }}</span>
      <UiButton size="sm" data-test="retry" @click="load">{{ t('common.retry') }}</UiButton>
    </div>

    <label v-if="classes.length" class="classes__search">
      <Search aria-hidden="true" />
      <span class="visually-hidden">{{ t('classes.search') }}</span>
      <input v-model="query" type="search" class="ui-control" :placeholder="t('classes.search')" />
    </label>

    <p v-if="classStore.catalog.loading && !classes.length" class="classes__state" role="status">{{ t('school.loading') }}</p>
    <UiEmptyState v-else-if="!classes.length && !loadFailed" :icon="UsersRound" :title="t('classes.emptyTitle')"
      :text="canManage ? t('classes.emptyAdmin') : t('classes.emptyTeacher')" />
    <p v-else-if="classes.length && !shown.length" class="classes__state">{{ t('school.noMatch') }}</p>
    <ul v-else-if="shown.length" class="classes__grid">
      <li v-for="cls in shown" :key="cls.class_id" class="class-card">
        <button type="button" class="class-card__open" @click="router.push({ name: 'ClassDetail', params: { id: cls.class_id } })">
          <span class="class-card__name">{{ cls.name }}</span>
          <span class="class-card__meta">{{ [cls.department?.name, personName(cls.head_teacher)].filter(Boolean).join(' · ') || t('classes.noDetails') }}</span>
          <span class="class-card__counts num">{{ t('classes.counts', { students: cls.student_count ?? 0, teachers: cls.teacher_count ?? 0 }) }}</span>
        </button>
        <RowActions v-if="canManage" class="class-card__actions" :name="cls.name ?? ''" @edit="openForm(cls)" @delete="crud.askDelete(cls)" />
      </li>
    </ul>

    <ClassForm v-if="editing" :class-obj="editing.class_id ? editing : null" :departments="departmentStore.items" :teachers="classStore.assignable.teachers"
      :schedules="scheduleStore.items" :saving="busy" :server-error="formError" @save="crud.submit" @close="editing = null" />
    <UiNameConfirmDialog v-if="deleting" :title="t('classes.deleteTitle')" :text="t('classes.deleteText')" :name="deleting.name ?? ''"
      :busy="busy" :error="deleteError" @confirm="crud.confirmDelete" @close="deleting = null" />
  </div>
</template>

<style scoped>
.classes { display: grid; gap: var(--sp-4); min-width: 0; color: var(--text); }
.classes__head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--sp-3); }
.classes__head h1 { margin: 0; font-size: var(--fs-2xl); font-weight: 650; }
.classes__sub { margin: 2px 0 0; color: var(--text-muted); }
.classes__error { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--sp-2); padding: var(--sp-2) var(--sp-3); border-radius: var(--r-control); background: var(--st-overdue-bg); color: var(--st-overdue); font-weight: 600; }
.classes__search { position: relative; display: block; max-width: 420px; }
.classes__search svg { position: absolute; top: 50%; left: 12px; width: 16px; height: 16px; color: var(--text-muted); transform: translateY(-50%); pointer-events: none; }
.classes__search input { padding-left: 36px; }
.classes__state { margin: 0; color: var(--text-muted); }
.classes__grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: var(--sp-3); margin: 0; padding: 0; list-style: none; }
.class-card { position: relative; border: 1px solid var(--border); border-radius: var(--r-card); background: var(--bg-sheet); }
.class-card:hover { border-color: var(--border-strong); box-shadow: var(--shadow-1); }
.class-card__open { display: grid; gap: 4px; width: 100%; padding: var(--sp-4); padding-right: 88px; border: 0; border-radius: var(--r-card); background: none; color: var(--text); font: inherit; text-align: left; cursor: pointer; }
.class-card__open:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: 2px; }
.class-card__name { font-size: var(--fs-lg); font-weight: 700; }
.class-card__meta { color: var(--text-muted); font-size: var(--fs-sm); }
.class-card__counts { color: var(--text-2); font-size: var(--fs-sm); }
.class-card__actions { position: absolute; top: var(--sp-2); right: var(--sp-2); }
</style>
