<script setup>
import { computed, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute, useRouter } from 'vue-router';
import { ArrowLeft, MessagesSquare, Search } from '@lucide/vue';
import { useAuthStore } from '@/stores/authStore';
import { useClassStore } from '@/stores/entities/schoolStores';
import { useChatStore } from '@/stores/entities/chatStore';
import { messageText } from '@/utils/serverMessage';
import { formatDay, personName } from '@/components/documents/documentFiles';
import UiAvatar from '@/components/ui/UiAvatar.vue';
import UiButton from '@/components/ui/UiButton.vue';
import '@/components/ui/ui-control.css';

// A class with its students, teachers and schedule (UC-20, decision D2).
// Admins change every class, a teacher of the class its members; everyone
// else reads. #147 FE14: tabs, avatars, a searchable member editor, both
// languages; the class chat for its members (T29, M21).
const { t, locale } = useI18n();
const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const classStore = useClassStore();
const chatStore = useChatStore();

const classId = computed(() => Number(route.params.id));
const cls = computed(() => classStore.current);
const tab = ref('overview');
const editing = ref(null); // 'students' | 'teachers'
const selection = ref([]);
const query = ref('');
const saving = ref(false);
const chatError = ref('');

const me = computed(() => Number(authStore.userId));
const teachesHere = computed(() => Boolean(cls.value && (cls.value.head_teacher?.user_id === me.value || cls.value.teachers.some((p) => p.user_id === me.value))));
const canEdit = computed(() => authStore.isAdmin || teachesHere.value);
const isMember = computed(() => teachesHere.value || Boolean(cls.value?.students.some((p) => p.user_id === me.value)));

const tabs = computed(() => [
  { id: 'overview', label: t('classes.tab.overview') },
  { id: 'students', label: t('classes.tab.students', { n: cls.value?.students.length ?? 0 }) },
  { id: 'teachers', label: t('classes.tab.teachers', { n: cls.value?.teachers.length ?? 0 }) },
  { id: 'schedule', label: t('classes.tab.schedule') },
]);
const candidates = computed(() => {
  const q = query.value.trim().toLowerCase();
  const list = editing.value === 'students' ? classStore.assignable.students : classStore.assignable.teachers;
  return list.filter((p) => !q || personName(p).toLowerCase().includes(q));
});

const tabButtons = ref([]);
function show(id) {
  tab.value = id;
  editing.value = null;
}
// a tablist: the arrows, Home and End move between the tabs (FE14 review)
function onTabKey(event, index) {
  const last = tabs.value.length - 1;
  const next = { ArrowRight: index === last ? 0 : index + 1, ArrowLeft: index === 0 ? last : index - 1, Home: 0, End: last }[event.key];
  if (next === undefined) return;
  event.preventDefault();
  show(tabs.value[next].id);
  tabButtons.value[next]?.focus();
}
async function startEditing(list) {
  try {
    await classStore.loadAssignable();
  } catch {
    return; // without the candidates the editor can't show anyone (review M36)
  }
  selection.value = cls.value[list].map((p) => p.user_id);
  query.value = '';
  editing.value = list;
}
async function saveMembers() {
  saving.value = true;
  try {
    if (editing.value === 'students') await classStore.setStudents(classId.value, selection.value);
    else await classStore.setTeachers(classId.value, selection.value);
    editing.value = null;
  } catch {
    // the store keeps the message (e.g. 403) for the page
  } finally {
    saving.value = false;
  }
}
async function openChat() {
  chatError.value = '';
  try {
    const room = await chatStore.openClassChat(classId.value);
    router.push({ name: 'Chat', query: { room: String(room.room_id) } });
  } catch {
    chatError.value = t('classes.chatError');
  }
}
onMounted(() => {
  classStore.current = null;
  classStore.open(classId.value).catch(() => {});
});
</script>

<template>
  <div class="class ds">
    <RouterLink :to="{ name: 'ClassList' }" class="class__back"><ArrowLeft aria-hidden="true" />{{ t('classes.title') }}</RouterLink>
    <header class="class__head">
      <div>
        <h1>{{ cls?.name ?? (classStore.catalog.error ? t('classes.notFound') : t('classes.loading')) }}</h1>
        <p v-if="cls" class="class__sub">{{ [cls.department?.name, cls.head_teacher && t('classes.headIs', { name: personName(cls.head_teacher) })].filter(Boolean).join(' · ') }}</p>
      </div>
      <UiButton v-if="isMember" @click="openChat"><template #icon><MessagesSquare aria-hidden="true" /></template>{{ t('classes.chat') }}</UiButton>
    </header>

    <p v-if="classStore.catalog.error" class="class__error" role="alert">{{ messageText(classStore.catalog.error, t) }}</p>
    <p v-if="chatError" class="class__error" role="alert">{{ chatError }}</p>

    <template v-if="cls">
      <div class="class__tabs" role="tablist" :aria-label="t('classes.sections')">
        <button v-for="(item, index) in tabs" :id="`class-tab-${item.id}`" :key="item.id" ref="tabButtons" type="button" role="tab"
          :aria-selected="tab === item.id ? 'true' : 'false'" :aria-controls="tab === item.id ? 'class-panel' : undefined" :tabindex="tab === item.id ? 0 : -1"
          @click="show(item.id)" @keydown="onTabKey($event, index)">{{ item.label }}</button>
      </div>

      <section id="class-panel" class="class__panel" role="tabpanel" :aria-labelledby="`class-tab-${tab}`">
        <dl v-if="tab === 'overview'" class="class__facts">
          <div><dt>{{ t('classes.name') }}</dt><dd>{{ cls.name }}</dd></div>
          <div><dt>{{ t('classes.department') }}</dt><dd>{{ cls.department?.name || '–' }}</dd></div>
          <div><dt>{{ t('classes.head') }}</dt><dd>{{ personName(cls.head_teacher) || '–' }}</dd></div>
          <div><dt>{{ t('classes.studentCount') }}</dt><dd class="num">{{ cls.students.length }}</dd></div>
        </dl>

        <template v-else-if="tab === 'students' || tab === 'teachers'">
          <div class="class__bar">
            <h2>{{ tab === 'students' ? t('classes.students') : t('classes.teachers') }}</h2>
            <UiButton v-if="canEdit && editing !== tab" size="sm" data-test="edit-members" @click="startEditing(tab)">{{ t('classes.editMembers') }}</UiButton>
          </div>

          <div v-if="editing === tab" class="member-editor">
            <label class="member-editor__search">
              <Search aria-hidden="true" />
              <span class="visually-hidden">{{ t('chat.findPerson') }}</span>
              <input v-model="query" type="search" class="ui-control" :placeholder="t('chat.findPerson')" />
            </label>
            <ul class="member-editor__list">
              <li v-for="person in candidates" :key="person.user_id">
                <label>
                  <input v-model="selection" type="checkbox" :value="person.user_id" />
                  <UiAvatar :name="personName(person)" size="sm" aria-hidden="true" />
                  <span>{{ personName(person) }}<small v-if="tab === 'students' && person.class_id && person.class_id !== classId">{{ t('classes.changesClass') }}</small></span>
                </label>
              </li>
            </ul>
            <div class="member-editor__actions">
              <UiButton @click="editing = null">{{ t('form.cancel') }}</UiButton>
              <UiButton variant="primary" data-test="save-members" :loading="saving" @click="saveMembers">{{ t('form.save') }}</UiButton>
            </div>
          </div>
          <ul v-else-if="cls[tab].length" class="member-list">
            <li v-for="person in cls[tab]" :key="person.user_id"><UiAvatar :name="personName(person)" size="sm" aria-hidden="true" /><span class="member-list__name">{{ personName(person) }}</span></li>
          </ul>
          <p v-else class="class__muted">{{ tab === 'students' ? t('classes.noStudents') : t('classes.noTeachers') }}</p>
        </template>

        <div v-else class="class__schedule">
          <template v-if="cls.schedule">
            <h2>{{ cls.schedule.name }}</h2>
            <p class="class__muted num">{{ t('classes.validRange', { from: formatDay(cls.schedule.valid_from, locale) || '–', to: formatDay(cls.schedule.valid_to, locale) || '–' }) }}</p>
            <RouterLink :to="{ name: 'Schedules' }" class="class__link">{{ t('classes.toSchedules') }}</RouterLink>
          </template>
          <p v-else class="class__muted">{{ t('classes.noSchedule') }}</p>
        </div>
      </section>
    </template>
  </div>
</template>

<style scoped>
.class { display: grid; gap: var(--sp-4); min-width: 0; color: var(--text); }
.class__back { display: inline-flex; align-items: center; gap: 6px; justify-self: start; color: var(--text-2); font-size: var(--fs-sm); font-weight: 600; text-decoration: none; }
.class__back:hover { color: var(--text); }
.class__back:focus-visible, .class__link:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: 2px; border-radius: 4px; }
.class__back svg { width: 16px; height: 16px; }
.class__head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--sp-3); }
.class__head h1 { margin: 0; font-size: var(--fs-2xl); font-weight: 650; }
.class__sub { margin: 2px 0 0; color: var(--text-muted); }
.class__error { margin: 0; padding: var(--sp-2) var(--sp-3); border-radius: var(--r-control); background: var(--st-overdue-bg); color: var(--st-overdue); font-weight: 600; }
.class__tabs { display: flex; flex-wrap: wrap; gap: 0 var(--sp-1); border-bottom: 1px solid var(--border); }
.class__tabs button { flex: none; padding: var(--sp-2) var(--sp-3); border: 0; border-bottom: 2px solid transparent; background: none; color: var(--text-muted); font: 600 var(--fs-sm) var(--font); white-space: nowrap; cursor: pointer; }
.class__tabs button[aria-selected="true"] { border-bottom-color: var(--primary); color: var(--primary-text); }
.class__tabs button:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: -2px; }
.class__panel { padding: var(--sp-4); border: 1px solid var(--border); border-radius: var(--r-card); background: var(--bg-sheet); }
.class__facts { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: var(--sp-4); margin: 0; }
.class__facts dt { color: var(--text-muted); font-size: var(--fs-xs); font-weight: 600; }
.class__facts dd { margin: 2px 0 0; font-weight: 600; }
.class__bar { display: flex; align-items: center; justify-content: space-between; gap: var(--sp-2); margin-bottom: var(--sp-3); }
.class__bar h2, .class__schedule h2 { margin: 0; font-size: var(--fs-lg); font-weight: 650; }
.member-list { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: var(--sp-2); margin: 0; padding: 0; list-style: none; }
.member-list li { display: flex; align-items: center; gap: var(--sp-3); padding: var(--sp-2); border-radius: var(--r-control); background: var(--bg-subtle); }
.member-editor { display: grid; gap: var(--sp-3); }
.member-editor__search { position: relative; display: block; max-width: 360px; }
.member-editor__search svg { position: absolute; top: 50%; left: 12px; width: 16px; height: 16px; color: var(--text-muted); transform: translateY(-50%); pointer-events: none; }
.member-editor__search input { padding-left: 36px; }
.member-editor__list { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 2px; max-height: 360px; margin: 0; padding: 0; overflow-y: auto; list-style: none; }
.member-editor__list label { display: flex; align-items: center; gap: var(--sp-3); min-height: 44px; padding: var(--sp-1) var(--sp-2); border-radius: var(--r-control); cursor: pointer; }
.member-editor__list label:hover { background: var(--bg-hover); }
.member-editor__list input { width: 18px; height: 18px; accent-color: var(--primary); }
.member-editor__list span { display: grid; }
.member-editor__list small { color: var(--st-soon); font-size: var(--fs-xs); }
.member-editor__actions { display: flex; justify-content: flex-end; gap: var(--sp-2); }
.class__muted { margin: 0; color: var(--text-muted); }
.class__schedule { display: grid; gap: var(--sp-2); justify-items: start; }
.class__link { color: var(--primary-text); font-weight: 600; }
</style>
