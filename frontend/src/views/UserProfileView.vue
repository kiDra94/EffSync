<script setup>
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { useAuthStore } from '@/stores/authStore';
import { useNotificationStore } from '@/stores/notificationStore';
import { useUserStore } from '@/stores/entities/userStore';
import { initials as initialsOf } from '@/utils/initials';
import UiTabs from '@/components/ui/UiTabs.vue';
import UserAvatar from '@/components/profile/UserAvatar.vue';
import AvatarEditor from '@/components/profile/AvatarEditor.vue';
import ProfileDetails from '@/components/profile/ProfileDetails.vue';
import SecurityTab from '@/components/notifications/SecurityTab.vue';
import SessionsList from '@/components/profile/SessionsList.vue';
import NotificationsList from '@/components/notifications/NotificationsList.vue';
import EmailPreferences from '@/components/notifications/EmailPreferences.vue';

// T47 (M27) and #147 FE16: the own profile with the tabs Profil, Sicherheit,
// Sitzungen (#165), Benachrichtigungen and E-Mail. Another person's profile (decision K14) is
// for admins only and read-only; everyone else is sent to their own.
const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const notificationStore = useNotificationStore();
const userStore = useUserStore();

// the keys written out, so the i18n check finds them
const TAB_LABELS = {
  profile: 'profile.tab.profile',
  security: 'profile.tab.security',
  sessions: 'profile.tab.sessions',
  notifications: 'profile.tab.notifications',
  email: 'profile.tab.email',
};
const TABS = Object.keys(TAB_LABELS);

const isOwn = computed(() => !route.params.id || String(route.params.id) === String(authStore.userId));
const isAdmin = computed(() => authStore.isAdmin);

// another person's profile, for admins
const other = ref(null);
const otherError = ref('');
const loadingOther = ref(false);

watch(() => route.params.id, async () => {
  other.value = null;
  otherError.value = '';
  if (isOwn.value) return;
  const toOwn = () => router.replace({ name: 'UserProfile', params: { id: String(authStore.userId) }, query: { ...route.query } });
  if (!isAdmin.value) {
    toOwn();
    return;
  }
  loadingOther.value = true;
  try {
    other.value = (await userStore.fetchUser(Number(route.params.id))).data;
  } catch (error) {
    // GET /users/:id needs manage_users, which an admin role may lack
    if (error?.response?.status === 403) {
      toOwn();
      return;
    }
    otherError.value = error?.response?.status === 404 ? 'profile.notFound' : 'profile.loadError';
  } finally {
    loadingOther.value = false;
  }
}, { immediate: true });

const user = computed(() => {
  if (!isOwn.value) return other.value;
  const details = authStore.userDetails ?? {};
  return { ...details, role: authStore.userRole || details.role };
});
const fullName = computed(() => [user.value?.firstname, user.value?.lastname].filter(Boolean).join(' ') || user.value?.username || '');
const initials = computed(() => initialsOf(user.value?.firstname, user.value?.lastname));
// a role's name in the UI language, the name itself for an unknown one
const roleLabel = (role) => (role ? t(`role.${String(role).toLowerCase()}`, String(role)) : '');
const roleText = computed(() => roleLabel(user.value?.role));
// #153 FG3 (G6, decision P4): another person's roles, one chip each; the
// same label once (FG3 review: it's the chip's key)
const otherRoles = computed(() => (isOwn.value ? [] : [...new Set((user.value?.roles ?? []).map(roleLabel).filter(Boolean))]));

// the tab follows the address (?tab=notifications from the bell)
const tab = ref(TABS.includes(route.query.tab) ? route.query.tab : 'profile');
watch(() => route.query.tab, (next) => { if (TABS.includes(next)) tab.value = next; });
function selectTab(next) {
  tab.value = next;
  router.replace({ query: { tab: next } });
}
const unread = computed(() => notificationStore.unreadCount);
const tabs = computed(() => TABS.map((id) => ({
  id,
  label: t(TAB_LABELS[id]),
  ...(id === 'notifications' && unread.value > 0
    ? { count: unread.value > 99 ? '99+' : unread.value, countLabel: t('profile.unread', { n: unread.value }) }
    : {}),
})));
</script>

<template>
  <div class="profile">
    <p v-if="loadingOther" class="profile__state" role="status">{{ t('profile.loading') }}</p>
    <p v-else-if="otherError" class="profile__state profile__state--error" role="alert">{{ t(otherError) }}</p>

    <template v-else-if="user">
      <header class="profile__head">
        <AvatarEditor v-if="isOwn" :initials="initials">
          <h1 class="profile__name">{{ fullName }}</h1>
          <p class="profile__sub">
            <span v-if="user.username">{{ user.username }}</span>
            <span v-if="roleText" class="profile__role">{{ roleText }}</span>
          </p>
        </AvatarEditor>
        <template v-else>
          <div class="profile__avatar" aria-hidden="true">
            <UserAvatar :picture="user.profile_picture" :initials="initials" />
          </div>
          <div class="profile__who">
            <h1 class="profile__name">{{ fullName }}</h1>
            <p class="profile__sub">
              <span v-if="user.username">{{ user.username }}</span>
              <span v-for="role in otherRoles" :key="role" class="profile__role">{{ role }}</span>
            </p>
          </div>
        </template>
      </header>

      <template v-if="isOwn">
        <UiTabs :model-value="tab" :tabs="tabs" :label="t('profile.sections')" id-prefix="profile" @update:model-value="selectTab" />
        <section id="profile-panel" class="profile__panel" role="tabpanel" :aria-labelledby="`profile-tab-${tab}`">
          <ProfileDetails v-if="tab === 'profile'" :user="user" :editable="true" />
          <SecurityTab v-else-if="tab === 'security'" />
          <SessionsList v-else-if="tab === 'sessions'" />
          <NotificationsList v-else-if="tab === 'notifications'" />
          <EmailPreferences v-else-if="tab === 'email'" />
        </section>
      </template>

      <template v-else-if="isAdmin">
        <p class="profile__note" role="note">
          {{ t('profile.readOnly') }}
          <RouterLink :to="{ name: 'AdminUsers' }" class="profile__link">{{ t('profile.manage') }}</RouterLink>
        </p>
        <ProfileDetails :user="user" :editable="false" />
      </template>
    </template>
  </div>
</template>

<style scoped>
.profile { display: grid; gap: var(--sp-5); max-width: 880px; }
.profile__head { display: flex; flex-wrap: wrap; align-items: center; gap: var(--sp-4); }
.profile__head > .avatar-editor { flex: 1; }
.profile__avatar { display: grid; place-items: center; width: 96px; height: 96px; overflow: hidden; border-radius: var(--r-full); background: var(--primary-subtle); color: var(--primary-text); font-size: var(--fs-xl); font-weight: 700; }
.profile__avatar :deep(img) { width: 100%; height: 100%; object-fit: cover; }
.profile__who { min-width: 0; }
.profile__name { margin: 0; font-size: var(--fs-2xl); font-weight: 700; line-height: var(--lh-tight); color: var(--text); overflow-wrap: anywhere; }
.profile__sub { display: flex; flex-wrap: wrap; align-items: center; gap: var(--sp-2); margin: var(--sp-1) 0 0; color: var(--text-muted); }
.profile__role { padding: 2px var(--sp-2); border-radius: var(--r-full); background: var(--bg-subtle); color: var(--text-2); font-size: var(--fs-xs); font-weight: 600; }
.profile__panel { min-width: 0; }
.profile__note { margin: 0; padding: var(--sp-3) var(--sp-4); border-radius: var(--r-card); background: var(--primary-subtle); color: var(--text); font-size: var(--fs-sm); }
.profile__link { color: var(--primary-text); font-weight: 600; }
.profile__link:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: 2px; }
.profile__state { margin: 0; color: var(--text-muted); }
.profile__state--error { color: var(--st-overdue); }
</style>
