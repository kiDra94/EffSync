<script setup>
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { Upload } from '@lucide/vue';
import UiField from '@/components/ui/UiField.vue';
import '@/components/ui/ui-control.css';

// #147 FE13: the upload area: a file by click or by dropping it here, linked
// to a task if one is chosen; the rules (T08: 25 MB, the formats) in sight
const props = defineProps({
  tasks: { type: Array, default: () => [] },
  modelValue: { type: String, default: '' },
  uploading: { type: Boolean, default: false },
});
const emit = defineEmits(['update:modelValue', 'pick']);
const { t } = useI18n();
const picker = ref(null);
const over = ref(false);

const ACCEPT = '.pdf,.jpg,.jpeg,.png,.gif,.bmp,.webp,.doc,.docx,.odt,.rtf,.txt,.md,.csv,.xls,.xlsx,.ppt,.pptx,.ods,.odp';
function choose() {
  if (!props.uploading) picker.value?.click();
}
function onPick(event) {
  const file = event.target.files?.[0];
  event.target.value = '';
  if (file) emit('pick', file);
}
// over a child the zone fires dragleave too: only leaving the zone counts (FE13 review)
function onLeave(event) {
  if (!event.currentTarget.contains(event.relatedTarget)) over.value = false;
}
const chosen = computed(() => props.tasks.find((task) => String(task.task_id) === props.modelValue));
function onDrop(event) {
  over.value = false;
  const file = event.dataTransfer?.files?.[0];
  if (file && !props.uploading) emit('pick', file);
}
defineExpose({ choose });
</script>

<template>
  <section class="upload" :aria-label="t('documents.uploadArea')">
    <div class="upload__drop" :class="{ 'is-over': over, 'is-busy': uploading }"
      @dragover.prevent="over = true" @dragleave="onLeave" @drop.prevent="onDrop">
      <Upload class="upload__icon" aria-hidden="true" />
      <p class="upload__lead">
        <button type="button" class="upload__choose" :disabled="uploading" @click="choose">{{ t('documents.chooseFile') }}</button>
        {{ uploading ? t('documents.uploading') : t('documents.orDrop') }}
      </p>
      <p class="upload__rules">{{ t('documents.rules') }}</p>
      <input ref="picker" type="file" class="visually-hidden" tabindex="-1" aria-hidden="true" :accept="ACCEPT" @change="onPick" />
    </div>
    <UiField v-slot="field" id="document-task-select" :label="t('documents.linkTask')" :help="chosen ? t('documents.linkedTo', { title: chosen.title || t('documents.untitled') }) : t('documents.linkHint')">
      <select :id="field.id" class="ui-control" :value="modelValue" :aria-describedby="field.describedBy" @change="emit('update:modelValue', $event.target.value)">
        <option value="">{{ t('documents.noTask') }}</option>
        <option v-for="task in tasks" :key="task.task_id" :value="String(task.task_id)">{{ task.title || t('documents.untitled') }}</option>
      </select>
    </UiField>
  </section>
</template>

<style scoped>
.upload { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); gap: var(--sp-4); align-items: start; padding: var(--sp-4); border: 1px solid var(--border); border-radius: var(--r-card); background: var(--bg-sheet); }
.upload__drop { display: grid; justify-items: center; gap: var(--sp-1); padding: var(--sp-5) var(--sp-4); border: 1.5px dashed var(--border-strong); border-radius: var(--r-card); text-align: center; transition: background var(--dur-fast), border-color var(--dur-fast); }
.upload__drop.is-over { border-color: var(--primary); background: var(--primary-subtle); }
.upload__drop.is-busy { opacity: 0.7; }
.upload__icon { width: 24px; height: 24px; color: var(--primary-text); }
.upload__lead { margin: 0; color: var(--text-2); }
.upload__choose { padding: 0; border: 0; background: none; color: var(--primary-text); font: 650 var(--fs-md) var(--font); text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
.upload__choose:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: 2px; border-radius: 2px; }
.upload__rules { max-width: 52ch; margin: 0; color: var(--text-muted); font-size: var(--fs-xs); }
@media (max-width: 760px) { .upload { grid-template-columns: minmax(0, 1fr); } }
</style>
