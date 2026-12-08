<script setup>
import { useI18n } from 'vue-i18n';
import { Plus, X } from '@lucide/vue';
import { PRIORITIES } from '@/config/priorities';
import '@/components/ui/ui-control.css';

// T105: the subtasks typed into a new project, sent along with it.
// #147 FE10: one-way (every change is a new list), both languages
const props = defineProps({
  modelValue: { type: Array, default: () => [] },
});
const emit = defineEmits(['update:modelValue']);
const { t } = useI18n();

const send = (list) => emit('update:modelValue', list);
const add = () => send([...props.modelValue, { title: '', priority_id: 2, status: 'TODO', progress: 0 }]);
const change = (index, patch) => send(props.modelValue.map((s, i) => (i === index ? { ...s, ...patch } : s)));
const remove = (index) => send(props.modelValue.filter((_, i) => i !== index));
</script>

<template>
  <div class="subtask-builder">
    <div class="subtask-builder__head">
      <h3>{{ t('subtaskBuilder.title') }}</h3>
      <button type="button" class="subtask-builder__add" data-test="add-subtask" @click="add"><Plus aria-hidden="true" />{{ t('subtaskBuilder.add') }}</button>
    </div>
    <p v-if="modelValue.length === 0" class="subtask-builder__empty">{{ t('subtaskBuilder.none') }}</p>
    <ul v-else class="subtask-builder__list">
      <li v-for="(subtask, index) in modelValue" :key="index" class="subtask-builder__item">
        <input class="ui-control" type="text" :value="subtask.title" :placeholder="t('subtaskBuilder.placeholder')"
          :aria-label="t('subtaskBuilder.titleN', { n: index + 1 })" @input="change(index, { title: $event.target.value })" />
        <select class="ui-control" :value="subtask.priority_id" :aria-label="t('subtaskBuilder.priorityN', { n: index + 1 })"
          @change="change(index, { priority_id: Number($event.target.value) })">
          <option v-for="priority in PRIORITIES" :key="priority.id" :value="priority.id">{{ priority.label }}</option>
        </select>
        <button type="button" class="subtask-builder__remove" data-test="remove-subtask" :aria-label="t('subtaskBuilder.removeN', { n: index + 1 })"
          :title="t('subtaskBuilder.removeN', { n: index + 1 })" @click="remove(index)"><X aria-hidden="true" /></button>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.subtask-builder { display: grid; gap: var(--sp-3); }
.subtask-builder__head { display: flex; align-items: center; justify-content: space-between; gap: var(--sp-2); }
.subtask-builder__head h3 { margin: 0; font-size: var(--fs-md); font-weight: 650; }
.subtask-builder__add { display: inline-flex; align-items: center; gap: 4px; height: 36px; padding: 0 var(--sp-3); border: 1px solid var(--border-strong); border-radius: var(--r-control); background: var(--bg-sheet); color: var(--text); font: 600 var(--fs-sm) var(--font); cursor: pointer; }
.subtask-builder__add:hover { background: var(--bg-hover); }
.subtask-builder__add svg { width: 14px; height: 14px; }
.subtask-builder__empty { margin: 0; color: var(--text-muted); font-size: var(--fs-sm); }
.subtask-builder__list { display: grid; gap: var(--sp-2); margin: 0; padding: 0; list-style: none; }
.subtask-builder__item { display: grid; grid-template-columns: minmax(0, 1fr) 140px 36px; gap: var(--sp-2); align-items: center; }
.subtask-builder__remove { display: grid; place-items: center; width: 36px; height: 36px; border: 0; border-radius: var(--r-full); background: none; color: var(--text-muted); cursor: pointer; }
.subtask-builder__remove:hover { background: var(--st-overdue-bg); color: var(--st-overdue); }
.subtask-builder__remove svg { width: 16px; height: 16px; }
@media (max-width: 480px) { .subtask-builder__item { grid-template-columns: minmax(0, 1fr) 36px; } .subtask-builder__item select { grid-row: 2; } }
</style>
