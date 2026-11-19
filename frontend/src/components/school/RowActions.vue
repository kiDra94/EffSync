<script setup>
import { useI18n } from 'vue-i18n';
import { Pencil, Trash2 } from '@lucide/vue';

// #147 FE14: a row's or card's "Bearbeiten" and "Löschen", named after the
// entry for screen readers; shared by the school pages
defineProps({
  name: { type: String, default: '' },
});
const emit = defineEmits(['edit', 'delete']);
const { t } = useI18n();
</script>

<template>
  <span class="row-actions">
    <button type="button" :title="t('school.edit')" :aria-label="t('school.editNamed', { name })" @click="emit('edit')"><Pencil aria-hidden="true" /></button>
    <button type="button" class="is-danger" :title="t('school.delete')" :aria-label="t('school.deleteNamed', { name })" @click="emit('delete')"><Trash2 aria-hidden="true" /></button>
  </span>
</template>

<style scoped>
.row-actions { display: inline-flex; flex: none; }
.row-actions button { display: grid; place-items: center; width: 36px; height: 36px; border: 0; border-radius: var(--r-full); background: none; color: var(--text-2); cursor: pointer; }
.row-actions button:hover { background: var(--bg-hover); color: var(--text); }
.row-actions button.is-danger:hover { background: var(--st-overdue-bg); color: var(--st-overdue); }
.row-actions button:focus-visible { outline: 2px solid var(--focus-ring); }
.row-actions svg { width: 17px; height: 17px; }
</style>
