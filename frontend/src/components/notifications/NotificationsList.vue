<script setup>
import { computed, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { Bell, CheckCheck, Trash2 } from '@lucide/vue';
import { useNotificationStore } from '@/stores/notificationStore';
import { useNow } from '@/composables/useNow';
import { notificationCategory, notificationIcon, notificationRoute, notificationText, notificationTime } from '@/utils/notifications';
import UiButton from '@/components/ui/UiButton.vue';
import UiIconButton from '@/components/ui/UiIconButton.vue';
import UiFilterChip from '@/components/ui/UiFilterChip.vue';
import UiEmptyState from '@/components/ui/UiEmptyState.vue';

// FA-42/FA-43 (T44, T45): all notifications on the profile. #147 FE16: the
// filters follow the types the backend sends (the old "Änderungen",
// "Kommentare" and "Fällig" never matched one); a click marks a
// notification as read and opens what it is about
const { t, locale } = useI18n();
const router = useRouter();
const store = useNotificationStore();
const now = useNow();

// the keys written out, so the i18n check finds them
const FILTER_LABELS = {
  all: 'notifications.filter.all',
  unread: 'notifications.filter.unread',
  tasks: 'notifications.filter.tasks',
  deadlines: 'notifications.filter.deadlines',
  documents: 'notifications.filter.documents',
  chat: 'notifications.filter.chat',
};
const FILTERS = Object.keys(FILTER_LABELS);
const filter = ref('all');
const selected = ref([]);

const idOf = (n) => n.notification_id ?? n.id;
const isUnread = (n) => !n.is_read && !n.read;
const matches = (n, name) =>
  name === 'all' || (name === 'unread' ? isUnread(n) : notificationCategory(n.type) === name);
const shown = computed(() => store.sortedNotifications.filter((n) => matches(n, filter.value)));
const countOf = (name) => store.notifications.filter((n) => matches(n, name)).length;

// a selection belongs to what the filter shows
watch(filter, () => { selected.value = []; });
const allSelected = computed(() => shown.value.length > 0 && shown.value.every((n) => selected.value.includes(idOf(n))));
function toggle(id) {
  selected.value = selected.value.includes(id) ? selected.value.filter((other) => other !== id) : [...selected.value, id];
}
function toggleAll() {
  selected.value = allSelected.value ? [] : shown.value.map(idOf);
}

async function open(notification) {
  await store.markAsRead(idOf(notification));
  const target = notificationRoute(notification);
  if (target) router.push(target);
}

async function deleteSelected() {
  const ids = [...selected.value];
  selected.value = [];
  await store.deleteNotifications(ids);
}

const textOf = (n) => notificationText(n, t);
</script>

<template>
  <div class="ds notifications">
    <div class="notifications__bar">
      <div class="notifications__filters" role="group" :aria-label="t('notifications.filterLabel')">
        <UiFilterChip v-for="name in FILTERS" :key="name" :pressed="filter === name" @click="filter = name">
          {{ t(FILTER_LABELS[name]) }}
          <span v-if="countOf(name)" class="notifications__count num">{{ countOf(name) }}</span>
        </UiFilterChip>
      </div>
      <div class="notifications__actions">
        <template v-if="selected.length">
          <UiButton size="sm" variant="ghost" @click="selected = []">{{ t('notifications.clearSelection') }}</UiButton>
          <UiButton size="sm" variant="danger" @click="deleteSelected">
            <Trash2 :size="16" aria-hidden="true" />{{ t('notifications.deleteSelected', { n: selected.length }) }}
          </UiButton>
        </template>
        <UiButton v-else-if="store.unreadCount > 0" size="sm" variant="tonal" @click="store.markAllAsRead()">
          <CheckCheck :size="16" aria-hidden="true" />{{ t('notifications.markAllRead') }}
        </UiButton>
      </div>
    </div>

    <p v-if="store.actionError" class="notifications__error" role="alert">{{ t(store.actionError) }}</p>

    <UiEmptyState v-if="shown.length === 0" :icon="Bell"
      :title="filter === 'all' ? t('notifications.emptyTitle') : t('notifications.emptyFilter')"
      :text="filter === 'all' ? t('notifications.emptyText') : ''" />

    <template v-else>
      <label class="notifications__all">
        <input type="checkbox" data-test="select-all" :checked="allSelected" @change="toggleAll" />
        {{ t('notifications.selectAll') }}
      </label>
      <ul class="notifications__list">
        <li v-for="n in shown" :key="idOf(n)" class="notification-row"
          :class="{ unread: isUnread(n), selected: selected.includes(idOf(n)) }">
          <input type="checkbox" class="notification-row__check" :checked="selected.includes(idOf(n))"
            :aria-label="t('notifications.select', { text: textOf(n) })" @change="toggle(idOf(n))" />
          <button type="button" class="notification-row__open" @click="open(n)">
            <span class="notification-row__icon" :class="`is-${notificationCategory(n.type)}`" aria-hidden="true">
              <component :is="notificationIcon(n.type)" :size="18" />
            </span>
            <span class="notification-row__body">
              <span class="notification-row__text">{{ textOf(n) }}</span>
              <span class="notification-row__meta">
                <time :datetime="n.created_at">{{ notificationTime(n.created_at || n.timestamp, now, locale) }}</time>
                <span v-if="isUnread(n)" class="visually-hidden">, {{ t('notifications.unreadMark') }}</span>
              </span>
            </span>
            <span v-if="isUnread(n)" class="notification-row__dot" aria-hidden="true"></span>
          </button>
          <UiIconButton class="notification-row__delete" size="sm" :label="t('notifications.deleteOne', { text: textOf(n) })"
            @click="store.deleteNotification(idOf(n))"><Trash2 :size="16" /></UiIconButton>
        </li>
      </ul>
    </template>

    <!-- M37: the API pages the notifications; older ones load on demand -->
    <div v-if="store.hasMore" class="notifications__more">
      <UiButton :disabled="store.isLoading" @click="store.loadMore()">
        {{ store.isLoading ? t('notifications.loading') : t('notifications.older') }}
      </UiButton>
    </div>
  </div>
</template>

<style scoped>
.notifications { display: grid; gap: var(--sp-4); }
.notifications__bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--sp-3); }
.notifications__filters { display: flex; flex-wrap: wrap; gap: var(--sp-2); }
.notifications__count { margin-left: 4px; color: var(--text-muted); font-size: var(--fs-xs); }
.notifications__actions { display: flex; flex-wrap: wrap; gap: var(--sp-2); }
.notifications__error { margin: 0; color: var(--st-overdue); font-size: var(--fs-sm); }
.notifications__all { display: inline-flex; align-items: center; gap: var(--sp-2); width: fit-content; font-size: var(--fs-sm); color: var(--text-2); cursor: pointer; }
.notifications__list { display: grid; margin: 0; padding: 0; list-style: none; border: 1px solid var(--border); border-radius: var(--r-card); background: var(--bg-sheet); overflow: hidden; }
.notification-row { display: flex; align-items: center; gap: var(--sp-2); padding: var(--sp-2) var(--sp-2) var(--sp-2) var(--sp-3); }
.notification-row + .notification-row { border-top: 1px solid var(--border); }
.notification-row.unread { background: var(--primary-subtle); }
.notification-row.selected { box-shadow: inset 3px 0 0 var(--primary); }
.notification-row__check, .notifications__all input { flex: none; width: 18px; height: 18px; accent-color: var(--primary); }
.notification-row__open { display: flex; flex: 1; align-items: center; gap: var(--sp-3); min-width: 0; padding: var(--sp-2); border: 0; border-radius: var(--r-control); background: none; color: var(--text); font: inherit; text-align: left; cursor: pointer; }
.notification-row__open:hover { background: var(--bg-subtle); }
.notification-row__open:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: -2px; }
.notification-row__icon { display: grid; flex: none; place-items: center; width: 36px; height: 36px; border-radius: var(--r-full); background: var(--bg-subtle); color: var(--text-2); }
.notification-row__icon.is-deadlines { background: var(--st-overdue-bg); color: var(--st-overdue); }
.notification-row__icon.is-tasks { background: var(--primary-subtle); color: var(--primary-text); }
.notification-row__icon.is-documents { background: var(--st-done-bg); color: var(--st-done); }
.notification-row__body { display: grid; gap: 2px; min-width: 0; }
.notification-row__text { overflow-wrap: anywhere; }
.unread .notification-row__text { font-weight: 600; }
.notification-row__meta { font-size: var(--fs-xs); color: var(--text-muted); }
.notification-row__dot { flex: none; width: 8px; height: 8px; margin-left: auto; border-radius: var(--r-full); background: var(--primary); }
.notification-row__delete { flex: none; color: var(--text-muted); }
.notifications__more { display: flex; justify-content: center; }
</style>
