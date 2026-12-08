<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import UiField from '@/components/ui/UiField.vue';
import UiInput from '@/components/ui/UiInput.vue';
import UiSelect from '@/components/ui/UiSelect.vue';

// #147 follow-up: search, task, grade state and order of the documents;
// the page filters its loaded list with them (filterDocuments)
const props = defineProps({
  modelValue: { type: Object, required: true },
  // [{ value, label }] of the tasks the documents are linked to
  tasks: { type: Array, required: true },
});
const emit = defineEmits(['update:modelValue']);
const { t } = useI18n();

const set = (key, value) => emit('update:modelValue', { ...props.modelValue, [key]: value });
const taskOptions = computed(() => [
  { value: 'all', label: t('documents.filter.allTasks') },
  { value: 'none', label: t('documents.filter.noTask') },
  ...props.tasks,
]);
const gradeOptions = computed(() => [
  { value: 'all', label: t('documents.filter.allGrades') },
  { value: 'graded', label: t('documents.filter.graded') },
  { value: 'open', label: t('documents.filter.open') },
]);
const sortOptions = computed(() => [
  { value: 'newest', label: t('documents.sort.newest') },
  { value: 'oldest', label: t('documents.sort.oldest') },
  { value: 'name', label: t('documents.sort.name') },
  { value: 'size', label: t('documents.sort.size') },
]);
</script>

<template>
  <div class="doc-filters" role="search">
    <UiField v-slot="field" id="doc-filter-query" :label="t('documents.filter.search')" class="doc-filters__search">
      <UiInput :id="field.id" type="search" :model-value="modelValue.query" :placeholder="t('documents.filter.searchHint')"
        @update:model-value="set('query', $event)" />
    </UiField>
    <UiField v-slot="field" id="doc-filter-task" :label="t('documents.filter.task')">
      <UiSelect :id="field.id" :model-value="modelValue.task" :options="taskOptions" @update:model-value="set('task', $event)" />
    </UiField>
    <UiField v-slot="field" id="doc-filter-grade" :label="t('documents.filter.grade')">
      <UiSelect :id="field.id" :model-value="modelValue.grade" :options="gradeOptions" @update:model-value="set('grade', $event)" />
    </UiField>
    <UiField v-slot="field" id="doc-filter-sort" :label="t('documents.filter.sort')">
      <UiSelect :id="field.id" :model-value="modelValue.sort" :options="sortOptions" @update:model-value="set('sort', $event)" />
    </UiField>
  </div>
</template>

<style scoped>
.doc-filters { display: grid; grid-template-columns: minmax(0, 2fr) repeat(3, minmax(0, 1fr)); gap: var(--sp-3); align-items: end; }
@media (max-width: 900px) {
  .doc-filters { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .doc-filters__search { grid-column: 1 / -1; }
}
@media (max-width: 480px) {
  .doc-filters { grid-template-columns: minmax(0, 1fr); }
}
</style>
