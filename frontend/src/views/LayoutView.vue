<script setup>
import { ref, watch, onMounted, onUnmounted } from 'vue';
import { useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { useAuthStore } from '@/stores/authStore';
import { useNotificationStore } from '@/stores/notificationStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { useTaskStore } from '@/stores/entities/taskStore';
import AppTopbar from '@/components/layout/AppTopbar.vue';
import AppSidebar from '@/components/layout/AppSidebar.vue';
import BottomNav from '@/components/layout/BottomNav.vue';
import MoreSheet from '@/components/layout/MoreSheet.vue';
import NewTaskFab from '@/components/layout/NewTaskFab.vue';

// #147 FE5: the app shell. Top bar and sidebar around the content sheet;
// below 900 px the bottom bar, the "Mehr" sheet and the floating "+" (Q12)
const { t } = useI18n();
const route = useRoute();
const authStore = useAuthStore();
const notificationStore = useNotificationStore();
// T68 (M25): the theme is the user's setting on the server
const settingsStore = useSettingsStore();
const taskStore = useTaskStore();
const moreOpen = ref(false);

async function startNotifications() {
  await notificationStore.fetchNotifications();
  notificationStore.initSocketListeners();
}

onMounted(async () => {
  if (!authStore.isAuthenticated) return;
  // after a reload the login didn't run: the settings come from the server
  // here (once per session; nothing else waits for them)
  settingsStore.ensureLoaded();
  authStore.loadProfilePicture();
  // the sidebar's open-task count
  if (!taskStore.tasks?.length) {
    // without them the count is just missing; the shell stays up (offline too)
    taskStore.getTasks().catch((error) => console.warn('Aufgaben für die Seitenleiste nicht geladen:', error));
  }
  await startNotifications();
});

// a login after a reload
watch(() => authStore.isAuthenticated, (isAuth) => {
  if (isAuth) startNotifications();
});

onUnmounted(() => notificationStore.destroySocketListeners());
</script>

<template>
  <!-- app-container and dark-mode: old views still style themselves with them until their milestone -->
  <div class="app-shell app-container" :class="{ 'dark-mode': settingsStore.isDark }">
    <a class="skip-link" href="#main">{{ t('shell.skip') }}</a>
    <AppTopbar class="app-shell__top" />
    <AppSidebar class="app-shell__side" />
    <main id="main" class="app-shell__main" tabindex="-1">
      <div class="app-shell__sheet" :class="{ 'app-shell__sheet--fill': route.meta.fill }">
        <router-view />
      </div>
    </main>
    <NewTaskFab v-if="route.meta.fab !== false" />
    <BottomNav :more-open="moreOpen" @more="moreOpen = true" />
    <MoreSheet v-model:open="moreOpen" />
  </div>
</template>

<style scoped>
.app-shell {
  display: grid;
  grid-template-columns: var(--sidebar-w) minmax(0, 1fr);
  grid-template-rows: var(--topbar-h) minmax(0, 1fr);
  /* a fixed screen: only the content scrolls, top bar and sidebar stay (the
     old layout's 100vh, which pages like the chat rely on) */
  height: 100dvh;
  overflow: hidden;
  background: var(--bg-canvas);
  color: var(--text);
  font-family: var(--font);
}
.app-shell__top { grid-column: 1 / -1; }
.app-shell__side { min-height: 0; }
.app-shell__main { min-width: 0; min-height: 0; padding: 0 var(--sp-4) var(--sp-4) 0; overflow-x: hidden; overflow-y: auto; }
.app-shell__main:focus { outline: none; }
.app-shell__sheet {
  position: relative;
  min-height: 100%;
  padding: var(--sp-6);
  border-radius: var(--r-sheet);
  background: var(--bg-sheet);
}
.app-shell__sheet--fill { height: 100%; overflow: hidden; }
.skip-link {
  position: absolute;
  top: var(--sp-2);
  left: var(--sp-2);
  z-index: 60;
  padding: var(--sp-2) var(--sp-4);
  border-radius: var(--r-control);
  background: var(--primary);
  color: var(--text-on-primary);
  font-weight: 600;
  transform: translateY(-200%);
}
.skip-link:focus { transform: none; }

@media (max-width: 900px) {
  .app-shell { grid-template-columns: minmax(0, 1fr); grid-template-rows: 56px 1fr; }
  .app-shell__side { display: none; }
  .app-shell__main { padding: 0; }
  .app-shell__sheet {
    padding: var(--sp-5) var(--sp-4) calc(88px + env(safe-area-inset-bottom));
    border-radius: var(--r-sheet) var(--r-sheet) 0 0;
  }
}
</style>
