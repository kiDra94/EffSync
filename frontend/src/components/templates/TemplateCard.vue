<script setup>
import { useI18n } from 'vue-i18n';
import { Copy, Pencil, Trash2 } from '@lucide/vue';

// T110: one template: name and description, edit and delete. #147 FE13
defineProps({
  template: { type: Object, required: true },
});
const emit = defineEmits(['edit', 'delete']);
const { t } = useI18n();
</script>

<template>
  <li class="template-card">
    <div class="template-card__head">
      <span class="template-card__icon" aria-hidden="true"><Copy /></span>
      <h2>{{ template.name }}</h2>
      <span class="template-card__actions">
        <button type="button" :title="t('templates.edit')" :aria-label="t('templates.editNamed', { name: template.name })" @click="emit('edit', template)"><Pencil aria-hidden="true" /></button>
        <button type="button" class="is-danger" :title="t('templates.delete')" :aria-label="t('templates.deleteNamed', { name: template.name })" @click="emit('delete', template)"><Trash2 aria-hidden="true" /></button>
      </span>
    </div>
    <p class="template-card__text">{{ template.description || t('templates.noDescription') }}</p>
  </li>
</template>

<style scoped>
.template-card { display: grid; gap: var(--sp-2); padding: var(--sp-4); border: 1px solid var(--border); border-radius: var(--r-card); background: var(--bg-sheet); }
.template-card__head { display: flex; align-items: center; gap: var(--sp-3); }
.template-card__icon { display: grid; place-items: center; width: 32px; height: 32px; flex: none; border-radius: var(--r-control); background: var(--primary-subtle); color: var(--primary-text); }
.template-card__icon svg { width: 16px; height: 16px; }
.template-card h2 { min-width: 0; flex: 1; margin: 0; font-size: var(--fs-md); font-weight: 650; overflow-wrap: anywhere; }
.template-card__actions { display: flex; flex: none; margin-right: -6px; }
.template-card__actions button { display: grid; place-items: center; width: 36px; height: 36px; border: 0; border-radius: var(--r-full); background: none; color: var(--text-muted); cursor: pointer; }
.template-card__actions button:hover { background: var(--bg-hover); color: var(--text); }
.template-card__actions button.is-danger:hover { background: var(--st-overdue-bg); color: var(--st-overdue); }
.template-card__actions button:focus-visible { outline: 2px solid var(--focus-ring); }
.template-card__actions svg { width: 16px; height: 16px; }
.template-card__text { display: -webkit-box; margin: 0; overflow: hidden; color: var(--text-2); white-space: pre-wrap; -webkit-line-clamp: 4; -webkit-box-orient: vertical; }
</style>
