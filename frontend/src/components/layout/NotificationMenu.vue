<script setup>
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { Bell, MessagesSquare, GraduationCap, SquareCheckBig } from '@lucide/vue';
import { useAuthStore } from '@/stores/authStore';
import { useNotificationStore } from '@/stores/notificationStore';
import { usePopover } from '@/composables/usePopover';
import { intlLocale } from '@/i18n';
import UiIconButton from '@/components/ui/UiIconButton.vue';

// #147 FE5: the bell with the unread count and the newest unread messages
// (T44, T45); the full list is on the profile's notification tab
const { t, locale } = useI18n();
const router = useRouter();
const authStore = useAuthStore();
const notificationStore = useNotificationStore();
const { open, root, trigger, toggle, hide, onKeydown } = usePopover();

const unread = computed(() => notificationStore.unreadCount);
const badge = computed(() => (unread.value > 99 ? '99+' : String(unread.value)));
const latest = computed(() => notificationStore.unreadNotifications.slice(0, 8));
const allRoute = computed(() => ({ name: 'UserProfile', params: { id: authStore.userId || 1 }, query: { tab: 'notifications' } }));

// the backend's texts stay German (decision L3); only the frame is translated
function iconOf(type = '') {
  if (type.includes('chat')) return MessagesSquare;
  if (type.includes('grade')) return GraduationCap;
  if (type.includes('task')) return SquareCheckBig;
  return Bell;
}

const timeOf = (n) => (n.created_at
  ? new Date(n.created_at).toLocaleString(intlLocale(locale.value), { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
  : '');

async function openNotification(n) {
  await notificationStore.markAsRead(n.notification_id || n.id);
  hide(false);
  router.push(allRoute.value);
}
</script>

<template>
  <div ref="root" class="notif" @keydown="onKeydown">
    <UiIconButton ref="trigger" data-test="bell" :aria-expanded="open"
      :label="unread ? t('notifications.unread', { n: unread }) : t('notifications.title')" @click="toggle">
      <Bell aria-hidden="true" />
      <span v-if="unread" class="badge-count" aria-hidden="true">{{ badge }}</span>
    </UiIconButton>

    <div v-if="open" class="notif__panel">
      <div class="notif__head">
        <h2 class="notif__title">{{ t('notifications.title') }}</h2>
        <button v-if="unread" type="button" class="notif__link" @click="notificationStore.markAllAsRead()">
          {{ t('notifications.markAll') }}
        </button>
      </div>
      <p v-if="latest.length === 0" class="notif__empty">{{ t('notifications.empty') }}</p>
      <ul v-else class="notif__list">
        <li v-for="n in latest" :key="n.notification_id || n.id">
          <button type="button" class="notif__item" @click="openNotification(n)">
            <component :is="iconOf(n.type)" class="notif__icon" aria-hidden="true" />
            <span class="notif__body">
              <span class="notif__text">{{ n.text || n.message }}</span>
              <span class="notif__time num">{{ timeOf(n) }}</span>
            </span>
          </button>
        </li>
      </ul>
      <router-link :to="allRoute" class="notif__all" @click="hide(false)">{{ t('notifications.all') }}</router-link>
    </div>
  </div>
</template>

<style scoped>
.notif { position: relative; }
.badge-count {
  position: absolute;
  top: 1px;
  right: 0;
  box-sizing: content-box;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  border: 2px solid var(--bg-canvas);
  border-radius: var(--r-full);
  /* the fill pair: white on --danger passes in both themes */
  background: var(--danger);
  color: var(--text-on-danger);
  font-size: 10px;
  font-weight: 700;
  line-height: 16px;
  text-align: center;
}
.notif__panel {
  position: absolute;
  top: calc(100% + var(--sp-2));
  right: 0;
  z-index: 40;
  width: min(360px, calc(100vw - 2 * var(--sp-3)));
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: var(--r-card);
  background: var(--bg-sheet);
  box-shadow: var(--shadow-3);
}
.notif__head { display: flex; align-items: center; gap: var(--sp-2); padding: var(--sp-3) var(--sp-4); border-bottom: 1px solid var(--border); }
.notif__title { flex: 1; margin: 0; font-size: var(--fs-md); font-weight: 650; }
.notif__link, .notif__all {
  border: 0;
  background: none;
  color: var(--primary-text);
  font: 600 var(--fs-sm) var(--font);
  text-decoration: none;
  cursor: pointer;
}
.notif__empty { margin: 0; padding: var(--sp-5) var(--sp-4); color: var(--text-muted); font-size: var(--fs-sm); }
.notif__list { max-height: 360px; margin: 0; padding: 0; overflow-y: auto; list-style: none; }
.notif__item {
  display: flex;
  gap: var(--sp-3);
  width: 100%;
  padding: var(--sp-3) var(--sp-4);
  border: 0;
  background: none;
  color: var(--text);
  text-align: left;
  cursor: pointer;
}
.notif__item:hover { background: var(--bg-hover); }
.notif__icon { flex: none; width: 18px; height: 18px; margin-top: 2px; color: var(--primary-text); stroke-width: 1.75; }
.notif__body { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.notif__text { font-size: var(--fs-sm); overflow-wrap: anywhere; }
.notif__time { color: var(--text-muted); font-size: var(--fs-xs); }
.notif__all { display: block; padding: var(--sp-3) var(--sp-4); border-top: 1px solid var(--border); text-align: center; }
</style>
