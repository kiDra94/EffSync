<script setup>
import { ref, computed, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { useLessonSlotStore } from '@/stores/entities/lessonSlotStore';
import { useAuthStore } from '@/stores/authStore';
import { useNow } from '@/composables/useNow';
import { todaysLessons } from '@/utils/lessons';
import UiPanel from '@/components/ui/UiPanel.vue';

// #147 FE7 (frame 1-2, decision K2): the user's own lessons today, the
// running one highlighted
const props = defineProps({ now: { type: Date, default: null } });

const { t } = useI18n();
const lessonSlotStore = useLessonSlotStore();
const authStore = useAuthStore();
const clock = useNow();
const slots = ref([]);
const loading = ref(true);
const failed = ref(false);

const lessons = computed(() => todaysLessons(slots.value, props.now ?? clock.value, authStore.userId));
// #153 FG1 (G4): the teacher after the room
const where = (lesson) => [lesson.className, lesson.room, lesson.teacher].filter(Boolean).join(' · ');

onMounted(async () => {
  try {
    slots.value = await lessonSlotStore.fetchMine();
  } catch {
    failed.value = true;
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <UiPanel :title="t('dashboard.today')">
    <template #actions>
      <router-link :to="{ name: 'Schedules' }" class="panel-link">{{ t('nav.schedules') }}</router-link>
    </template>
    <div v-if="loading" class="panel-loading" aria-hidden="true"></div>
    <p v-else-if="failed" class="panel-error">{{ t('dashboard.lessonsError') }}</p>
    <p v-else-if="lessons.length === 0" class="panel-empty">{{ t('dashboard.noLessons') }}</p>
    <ul v-else class="lessons">
      <li v-for="lesson in lessons" :key="lesson.id" class="lesson" :class="{ 'is-now': lesson.now }"
        :aria-current="lesson.now ? 'time' : undefined">
        <span class="lesson__time num">{{ lesson.start }}<br />{{ lesson.end }}</span>
        <span class="lesson__text">
          <span class="lesson__subject">{{ lesson.subject ?? t('dashboard.lesson') }}</span>
          <span v-if="where(lesson)" class="lesson__where" :title="where(lesson)">{{ where(lesson) }}</span>
        </span>
        <span v-if="lesson.now" class="lesson__now">{{ t('dashboard.now') }}</span>
      </li>
    </ul>
  </UiPanel>
</template>

<style scoped src="./dashboard-panel.css"></style>
<style scoped>
.lessons { display: grid; grid-template-columns: minmax(0, 1fr); gap: 2px; margin: 0; padding: 0; list-style: none; }
.lesson { display: flex; align-items: center; gap: var(--sp-4); padding: var(--sp-2) var(--sp-3); border-radius: var(--r-control); }
.lesson.is-now { background: var(--primary-subtle); }
.lesson__time { flex: none; width: 44px; color: var(--text-muted); font-size: var(--fs-sm); line-height: 1.3; }
.lesson__text { display: flex; flex: 1; flex-direction: column; min-width: 0; }
.lesson__subject { font-weight: 600; }
.is-now .lesson__subject { color: var(--primary-text); }
.lesson__where { overflow: hidden; color: var(--text-muted); font-size: var(--fs-sm); text-overflow: ellipsis; white-space: nowrap; }
.lesson__now { color: var(--primary-text); font-size: var(--fs-sm); font-weight: 600; }
</style>
