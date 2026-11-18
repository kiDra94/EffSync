<script setup>
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { Plus, MessagesSquare } from '@lucide/vue';
import { useAuthStore } from '@/stores/authStore';
import { useNewTask } from '@/composables/useNewTask';
import { useNow } from '@/composables/useNow';
import { intlLocale } from '@/i18n';
import UiButton from '@/components/ui/UiButton.vue';

// #147 FE7 (frame 1-2): the greeting, the date line and P1 (08_…:280, F8):
// the quick actions "Neue Aufgabe" and "Chat öffnen"
const props = defineProps({
  // submissions waiting for the teacher's grade; null or 0 says nothing
  toGrade: { type: Number, default: null },
  // tests set the time; otherwise the shared minute clock (an open page follows it)
  now: { type: Date, default: null },
});

const { t, locale } = useI18n();
const router = useRouter();
const authStore = useAuthStore();
const newTask = useNewTask();
const clock = useNow();
const current = computed(() => props.now ?? clock.value);

const name = computed(() => authStore.userDetails?.firstname || authStore.userDetails?.username || '');
const greetingKey = computed(() => {
  const hour = current.value.getHours();
  if (hour < 11) return 'dashboard.greeting.morning';
  if (hour < 18) return 'dashboard.greeting.day';
  return 'dashboard.greeting.evening';
});
const date = computed(() => current.value.toLocaleDateString(intlLocale(locale.value), { weekday: 'long', day: 'numeric', month: 'long' }));
const sub = computed(() => [date.value, props.toGrade ? t('dashboard.toGrade', props.toGrade) : null].filter(Boolean).join(' · '));
</script>

<template>
  <header class="greeting">
    <div class="greeting__text">
      <h1 class="greeting__title">{{ t(greetingKey, { name }) }}</h1>
      <p class="greeting__sub">{{ sub }}</p>
    </div>
    <div class="greeting__actions">
      <UiButton variant="primary" @click="newTask"><template #icon><Plus aria-hidden="true" /></template>{{ t('nav.newTask') }}</UiButton>
      <UiButton @click="router.push({ name: 'Chat' })"><template #icon><MessagesSquare aria-hidden="true" /></template>{{ t('dashboard.openChat') }}</UiButton>
    </div>
  </header>
</template>

<style scoped>
.greeting { display: flex; flex-wrap: wrap; align-items: center; gap: var(--sp-4); }
.greeting__text { flex: 1 1 320px; min-width: 0; }
.greeting__title { margin: 0; font-size: var(--fs-3xl); font-weight: 650; letter-spacing: -0.01em; }
.greeting__sub { margin: 4px 0 0; color: var(--text-muted); font-size: var(--fs-md); }
.greeting__actions { display: flex; gap: var(--sp-2); }
@media (max-width: 600px) {
  .greeting__actions { flex: 1 1 100%; flex-wrap: wrap; }
  .greeting__actions > * { flex: 1 1 130px; }
}
</style>
