<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { UserRound, Settings, ShieldCheck, LogOut } from '@lucide/vue';
import { useAuthStore } from '@/stores/authStore';
import { usePopover } from '@/composables/usePopover';
import UiAvatar from '@/components/ui/UiAvatar.vue';
import LanguageSwitch from '@/components/settings/LanguageSwitch.vue';
import HelpLink from '@/components/help/HelpLink.vue';

// #147 FE5: the account menu: profile, settings, the user's own rights
// ("Meine Rechte", W3), the help for this screen (#50), the language
// (decision L2) and logout
const { t } = useI18n();
const authStore = useAuthStore();
const { open, root, trigger, toggle, hide, onKeydown } = usePopover();

const details = computed(() => authStore.userDetails ?? {});
const name = computed(() => [details.value.firstname, details.value.lastname].filter(Boolean).join(' ')
  || details.value.username || '?');
const handle = computed(() => (details.value.username ? `@${details.value.username}` : ''));
// written out, so check:i18n sees every key in use
const ROLE_KEYS = { student: 'role.student', teacher: 'role.teacher', admin: 'role.admin', superuser: 'role.superuser' };
const roleKey = computed(() => ROLE_KEYS[authStore.userRole] ?? null);

const links = computed(() => [
  { key: 'profile', to: { name: 'UserProfile', params: { id: authStore.userId || 1 } }, icon: UserRound, labelKey: 'account.profile' },
  { key: 'settings', to: { name: 'Settings' }, icon: Settings, labelKey: 'account.settings' },
  { key: 'permissions', to: { name: 'PermissionsDetail' }, icon: ShieldCheck, labelKey: 'account.permissions' },
]);

async function logout() {
  hide(false);
  await authStore.logout();
}
</script>

<template>
  <div ref="root" class="account" @keydown="onKeydown">
    <!-- the name as hidden text, not aria-label: axe wants the visible initials in an aria-label -->
    <button ref="trigger" type="button" class="account__btn" :aria-expanded="open" @click="toggle">
      <UiAvatar :name="name" :picture="authStore.profilePicture" aria-hidden="true" />
      <span class="visually-hidden">{{ t('account.menu', { name }) }}</span>
    </button>

    <div v-if="open" class="account__panel">
      <div class="account__head">
        <strong class="account__name">{{ name }}</strong>
        <span class="account__sub">{{ [handle, roleKey && t(roleKey)].filter(Boolean).join(' · ') }}</span>
      </div>
      <ul class="account__list">
        <li v-for="link in links" :key="link.key">
          <router-link :to="link.to" class="account__item" @click="hide(false)">
            <component :is="link.icon" aria-hidden="true" />{{ t(link.labelKey) }}
          </router-link>
        </li>
        <li><HelpLink class="account__item" @click="hide(false)" /></li>
      </ul>
      <div class="account__lang"><LanguageSwitch /></div>
      <button type="button" class="account__item account__item--danger" @click="logout">
        <LogOut aria-hidden="true" />{{ t('account.logout') }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.account { position: relative; }
.account__btn { display: grid; margin-left: var(--sp-1); padding: 4px; border: 0; border-radius: var(--r-full); background: none; cursor: pointer; }
.account__panel {
  position: absolute;
  top: calc(100% + var(--sp-2));
  right: 0;
  z-index: 40;
  width: min(300px, calc(100vw - 2 * var(--sp-3)));
  padding: var(--sp-2) 0;
  border: 1px solid var(--border);
  border-radius: var(--r-card);
  background: var(--bg-sheet);
  box-shadow: var(--shadow-3);
}
.account__head { display: flex; flex-direction: column; gap: 2px; padding: var(--sp-2) var(--sp-4) var(--sp-3); border-bottom: 1px solid var(--border); }
.account__name { font-size: var(--fs-md); }
.account__sub { color: var(--text-muted); font-size: var(--fs-sm); overflow-wrap: anywhere; }
.account__list { margin: 0; padding: var(--sp-2) 0; list-style: none; border-bottom: 1px solid var(--border); }
.account__item {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  width: 100%;
  padding: var(--sp-2) var(--sp-4);
  border: 0;
  background: none;
  color: var(--text);
  font: 500 var(--fs-sm) var(--font);
  text-align: left;
  text-decoration: none;
  cursor: pointer;
}
.account__item:hover { background: var(--bg-hover); color: var(--text); text-decoration: none; }
.account__item svg { width: 18px; height: 18px; color: var(--text-2); stroke-width: 1.75; }
/* red as text: --st-overdue (--danger is the fill for white text) */
.account__item--danger, .account__item--danger svg { color: var(--st-overdue); }
.account__item--danger { margin-top: var(--sp-2); }
.account__lang { padding: var(--sp-3) var(--sp-4); border-bottom: 1px solid var(--border); }
</style>
