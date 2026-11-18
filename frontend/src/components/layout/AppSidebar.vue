<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { Plus } from '@lucide/vue';
import { useAuthStore } from '@/stores/authStore';
import { useTaskStore } from '@/stores/entities/taskStore';
import { useNotificationStore } from '@/stores/notificationStore';
import { navigation } from '@/config/navigation';
import { useNewTask } from '@/composables/useNewTask';

// #147 FE5: the labelled sidebar per role (W2, W3); administration behind
// the gear (T76, 07_…:35); hidden below 900 px, where BottomNav takes over
const { t } = useI18n();
const authStore = useAuthStore();
const taskStore = useTaskStore();
const notificationStore = useNotificationStore();
const newTask = useNewTask();

// read out as "Aufgaben, 12 offen" instead of "Aufgaben12"
const COUNT_KEYS = { tasks: 'nav.countOpen', chat: 'nav.countUnread' };

const groups = computed(() => navigation(authStore.userRole));

// open tasks counted as the dashboard does (all not COMPLETED); unread chat
// messages from the notifications
const counts = computed(() => ({
  tasks: (taskStore.tasks ?? []).filter((task) => task.status !== 'COMPLETED').length,
  chat: notificationStore.unreadNotifications.filter((n) => n.type === 'chat_message').length,
}));
</script>

<template>
  <nav class="sidebar ds" :aria-label="t('nav.label')">
    <button type="button" class="new-task-btn" @click="newTask">
      <Plus aria-hidden="true" />{{ t('nav.newTask') }}
    </button>
    <section v-for="group in groups" :key="group.key" class="sidebar__group" :aria-labelledby="`nav-${group.key}`">
      <h2 :id="`nav-${group.key}`" class="sidebar__heading" :class="{ 'visually-hidden': group.key === 'main' }">
        {{ t(group.labelKey) }}
      </h2>
      <ul class="sidebar__list">
        <li v-for="item in group.items" :key="item.id">
          <router-link :to="item.to" class="side-link">
            <component :is="item.icon" aria-hidden="true" />
            <span class="side-link__label">{{ t(item.labelKey) }}</span>
            <span v-if="counts[item.id]" class="side-link__count">
              <span aria-hidden="true">{{ counts[item.id] }}</span>
              <span class="visually-hidden">{{ t(COUNT_KEYS[item.id], { n: counts[item.id] }) }}</span>
            </span>
          </router-link>
        </li>
      </ul>
    </section>
  </nav>
</template>

<style scoped>
.sidebar {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: var(--sp-2) var(--sp-3) var(--sp-4);
  overflow-y: auto;
}
.new-task-btn {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-3);
  width: fit-content;
  height: 52px;
  margin: 0 0 var(--sp-4) var(--sp-1);
  padding: 0 var(--sp-6) 0 var(--sp-4);
  border: 0;
  border-radius: 16px;
  background: var(--bg-sheet);
  color: var(--text);
  font: 600 var(--fs-md) var(--font);
  box-shadow: var(--shadow-2);
  cursor: pointer;
  transition: box-shadow var(--dur) var(--ease-out);
}
.new-task-btn svg { width: 22px; height: 22px; color: var(--primary-text); stroke-width: 2; }
.new-task-btn:hover { box-shadow: var(--shadow-3); }
.sidebar__heading {
  margin: 0;
  padding: var(--sp-4) var(--sp-4) var(--sp-1);
  color: var(--text-muted);
  font-size: var(--fs-xs);
  font-weight: 600;
}
.sidebar__list { display: flex; flex-direction: column; gap: 2px; margin: 0; padding: 0; list-style: none; }
.side-link {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  height: 40px;
  padding: 0 var(--sp-3) 0 var(--sp-4);
  border-radius: var(--r-full);
  color: var(--text-2);
  font-weight: 500;
  text-decoration: none;
}
.side-link svg { width: 18px; height: 18px; stroke-width: 1.75; flex: none; }
.side-link:hover { background: var(--bg-hover); color: var(--text-2); text-decoration: none; }
.side-link.router-link-active { background: var(--primary-subtle); color: var(--primary-text); font-weight: 600; }
.side-link__count { margin-left: auto; color: var(--text-muted); font-size: var(--fs-xs); font-weight: 600; }
.router-link-active .side-link__count { color: var(--primary-text); }
</style>
