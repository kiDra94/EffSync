<script setup>
import { useI18n } from 'vue-i18n';
import { Plus } from '@lucide/vue';
import { useNewTask } from '@/composables/useNewTask';

// #147 FE5 (decision Q12): on phones the floating "+" for a new task
const { t } = useI18n();
const newTask = useNewTask();
</script>

<template>
  <button type="button" class="fab ds" :aria-label="t('nav.newTask')" :title="t('nav.newTask')" @click="newTask">
    <Plus aria-hidden="true" />
  </button>
</template>

<style scoped>
.fab {
  position: fixed;
  right: var(--sp-4);
  bottom: calc(80px + env(safe-area-inset-bottom));
  z-index: 21;
  display: none;
  place-items: center;
  width: 56px;
  height: 56px;
  border: 0;
  border-radius: 16px;
  background: var(--primary);
  color: var(--text-on-primary);
  box-shadow: var(--shadow-3);
  cursor: pointer;
}
.fab:hover { background: var(--primary-hover); }
.fab:active { background: var(--primary-pressed); }
.fab svg { width: 24px; height: 24px; stroke-width: 2; }

@media (max-width: 900px) {
  .fab { display: grid; }
}
</style>
