<script setup>
import { computed, onMounted, ref } from 'vue';
import { roleLabel } from '@/utils/roles';
import { useI18n } from 'vue-i18n';
import { RefreshCw } from '@lucide/vue';
import { useUserStore } from '@/stores/entities/userStore';
import { serverMessage } from '@/utils/serverMessage';
import { validityText } from '@/utils/validity';
import { messageText } from '@/utils/serverMessage';
import UiButton from '@/components/ui/UiButton.vue';

// T76 (UC-31): the signed-in user's roles, direct permissions with their
// validity (valid, expired, not yet valid) and the permissions the roles give.
// #147 FE15: both languages, the states as chips. M25 (Q19): through the store.
const { t, locale } = useI18n();
const userStore = useUserStore();
const loading = ref(true);
// { key } or { text }, so the message follows a language switch (FE15 review)
const error = ref(null);
const data = ref({ roles: [], directPermissions: [], rolePermissions: [] });

// written out, so check:i18n sees every key in use
const STATES = {
  VALID: { key: 'permissions.state.valid', tone: 'done' },
  EXPIRED: { key: 'permissions.state.expired', tone: 'overdue' },
  NOT_YET_VALID: { key: 'permissions.state.future', tone: 'soon' },
};
const stateOf = (perm) => STATES[perm.status] ?? { key: 'permissions.state.unknown', tone: 'todo' };
const count = (status) => data.value.directPermissions.filter((p) => p.status === status).length;
const summary = computed(() => [
  t('permissions.summary.valid', { n: count('VALID') }),
  t('permissions.summary.expired', { n: count('EXPIRED') }),
  t('permissions.summary.future', { n: count('NOT_YET_VALID') }),
].join(' · '));
const range = (perm) => validityText(perm, t, locale.value);

async function load() {
  loading.value = true;
  error.value = null;
  try {
    const answer = await userStore.fetchMyPermissions();
    data.value = { roles: [], directPermissions: [], rolePermissions: [], ...answer.data };
  } catch (e) {
    error.value = serverMessage(e) ? { text: serverMessage(e) } : { key: 'permissions.loadError' };
  } finally {
    loading.value = false;
  }
}
onMounted(load);
</script>

<template>
  <div class="perms">
    <header class="perms__head">
      <div>
        <h1>{{ t('permissions.title') }}</h1>
        <p class="perms__sub">{{ t('permissions.sub') }}</p>
      </div>
      <UiButton :loading="loading" @click="load"><template #icon><RefreshCw aria-hidden="true" /></template>{{ t('permissions.refresh') }}</UiButton>
    </header>

    <div v-if="error" class="perms__error" role="alert">
      <span>{{ messageText(error, t) }}</span>
      <UiButton size="sm" data-test="retry" @click="load">{{ t('common.retry') }}</UiButton>
    </div>
    <p v-else-if="loading" class="perms__muted" role="status">{{ t('permissions.loading') }}</p>

    <template v-else>
      <section class="perms__card perm-roles">
        <h2>{{ t('permissions.roles', { n: data.roles.length }) }}</h2>
        <ul v-if="data.roles.length" class="perms__roles">
          <li v-for="role in data.roles" :key="role.role_id">
            <h3>{{ roleLabel(t, role.name) }}</h3>
            <p v-if="!role.permissions?.length" class="perms__muted">{{ t('permissions.roleEmpty') }}</p>
            <ul v-else class="perms__chips">
              <li v-for="perm in role.permissions" :key="perm.name" class="perms__chip">{{ perm.name }}</li>
            </ul>
          </li>
        </ul>
        <p v-else class="perms__muted">{{ t('permissions.noRoles') }}</p>
      </section>

      <section class="perms__card perm-direct">
        <div class="perms__bar">
          <h2>{{ t('permissions.direct', { n: data.directPermissions.length }) }}</h2>
          <p v-if="data.directPermissions.length" class="perm-summary num">{{ summary }}</p>
        </div>
        <ul v-if="data.directPermissions.length" class="perms__list">
          <li v-for="perm in data.directPermissions" :key="perm.name">
            <span class="perms__name">{{ perm.name }}<small v-if="perm.description">{{ perm.description }}</small></span>
            <span class="perms__range num">{{ range(perm) }}</span>
            <span class="perm-state" :class="`tone-${stateOf(perm).tone}`">{{ t(stateOf(perm).key) }}</span>
          </li>
        </ul>
        <p v-else class="perms__muted">{{ t('permissions.noDirect') }}</p>
      </section>

      <section class="perms__card perm-from-roles">
        <h2>{{ t('permissions.fromRoles', { n: data.rolePermissions.length }) }}</h2>
        <ul v-if="data.rolePermissions.length" class="perms__list">
          <li v-for="perm in data.rolePermissions" :key="perm.name">
            <span class="perms__name">{{ perm.name }}<small v-if="perm.description">{{ perm.description }}</small></span>
          </li>
        </ul>
        <p v-else class="perms__muted">{{ t('permissions.noFromRoles') }}</p>
      </section>
    </template>
  </div>
</template>

<style scoped>
.perms { display: grid; gap: var(--sp-4); min-width: 0; color: var(--text); }
.perms__head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--sp-3); }
.perms__head h1 { margin: 0; font-size: var(--fs-2xl); font-weight: 650; }
.perms__sub { margin: 2px 0 0; color: var(--text-muted); }
.perms__error { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--sp-2); padding: var(--sp-2) var(--sp-3); border-radius: var(--r-control); background: var(--st-overdue-bg); color: var(--st-overdue); font-weight: 600; }
.perms__muted { margin: 0; color: var(--text-muted); font-size: var(--fs-sm); }
.perms__card { display: grid; gap: var(--sp-3); padding: var(--sp-4); border: 1px solid var(--border); border-radius: var(--r-card); background: var(--bg-sheet); }
.perms__card h2 { margin: 0; font-size: var(--fs-lg); font-weight: 650; }
.perms__bar { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: var(--sp-2); }
.perm-summary { margin: 0; color: var(--text-muted); font-size: var(--fs-sm); }
.perms__roles { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: var(--sp-3); margin: 0; padding: 0; list-style: none; }
.perms__roles > li { display: grid; gap: var(--sp-2); padding: var(--sp-3); border-radius: var(--r-control); background: var(--bg-subtle); }
.perms__roles h3 { margin: 0; font-size: var(--fs-md); font-weight: 650; }
.perms__chips { display: flex; flex-wrap: wrap; gap: 6px; margin: 0; padding: 0; list-style: none; }
.perms__chip { padding: 2px 8px; border-radius: var(--r-full); background: var(--bg-sheet); color: var(--text-2); font-size: var(--fs-xs); font-weight: 600; }
.perms__list { display: grid; gap: 2px; margin: 0; padding: 0; list-style: none; }
.perms__list > li { display: flex; flex-wrap: wrap; align-items: center; gap: var(--sp-2) var(--sp-3); padding: var(--sp-2) 0; border-bottom: 1px solid var(--border); }
.perms__list > li:last-child { border-bottom: 0; }
.perms__name { display: grid; flex: 1 1 220px; min-width: 0; font-weight: 600; overflow-wrap: anywhere; }
.perms__name small { color: var(--text-muted); font-size: var(--fs-xs); font-weight: 400; }
.perms__range { color: var(--text-muted); font-size: var(--fs-sm); }
.perm-state { padding: 2px 8px; border-radius: var(--r-full); font-size: var(--fs-xs); font-weight: 650; }
.tone-done { background: var(--st-done-bg); color: var(--st-done); }
.tone-overdue { background: var(--st-overdue-bg); color: var(--st-overdue); }
.tone-soon { background: var(--st-soon-bg); color: var(--st-soon); }
.tone-todo { background: var(--st-todo-bg); color: var(--st-todo); }
</style>
