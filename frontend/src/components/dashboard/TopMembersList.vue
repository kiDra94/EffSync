<script setup>
import { onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useMetricsStore } from '@/stores/metricsStore';
import UiPanel from '@/components/ui/UiPanel.vue';
import UiAvatar from '@/components/ui/UiAvatar.vue';

// FA-35 (T40): the five members with the most completed tasks.
// M25: data through the store; #147 FE7: the new design
const { t } = useI18n();
const metricsStore = useMetricsStore();
const members = ref([]);
const loading = ref(true);
const failed = ref(false);

const nameOf = (member) => `${member.firstname} ${member.lastname}`;

onMounted(async () => {
  try {
    members.value = await metricsStore.getMetric('top-members');
  } catch {
    failed.value = true;
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <UiPanel :title="t('dashboard.topMembers')">
    <template #actions><span class="caption">{{ t('dashboard.completedTasks') }}</span></template>
    <div v-if="loading" class="panel-loading" aria-hidden="true"></div>
    <p v-else-if="failed" class="panel-error">{{ t('dashboard.membersError') }}</p>
    <p v-else-if="members.length === 0" class="panel-empty">{{ t('dashboard.noMembers') }}</p>
    <ol v-else class="members">
      <li v-for="(member, index) in members" :key="member.user_id" class="member">
        <span class="rank num">{{ index + 1 }}</span>
        <UiAvatar :name="nameOf(member)" size="sm" aria-hidden="true" />
        <span class="member__name">{{ nameOf(member) }}</span>
        <span class="member__count num">{{ member.completed }}</span>
      </li>
    </ol>
  </UiPanel>
</template>

<style scoped src="./dashboard-panel.css"></style>
<style scoped>
.caption { color: var(--text-muted); font-size: var(--fs-xs); }
.members { display: grid; gap: var(--sp-1); margin: 0; padding: 0; list-style: none; }
.member { display: flex; align-items: center; gap: var(--sp-3); padding: 6px 0; }
.rank { width: 16px; color: var(--text-muted); font-size: var(--fs-sm); }
.member__name { flex: 1; min-width: 0; font-size: var(--fs-sm); overflow-wrap: anywhere; }
.member__count { font-weight: 650; }
</style>
