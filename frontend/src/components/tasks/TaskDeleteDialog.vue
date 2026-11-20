<script setup>
import { ref, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import UiDialog from '@/components/ui/UiDialog.vue';
import UiField from '@/components/ui/UiField.vue';
import UiInput from '@/components/ui/UiInput.vue';
import UiButton from '@/components/ui/UiButton.vue';

// T109 (07_…:216): deleting a task needs its exact title, case included; the
// button stays disabled until then. #147 FE10: a UiDialog
const props = defineProps({
  task: { type: Object, default: null },
  // #147 FE17: why the delete failed; the question stays open with it
  error: { type: String, default: '' },
});
const emit = defineEmits(['delete', 'close']);
const { t } = useI18n();

const confirmationText = ref('');
const isConfirmed = computed(() => Boolean(props.task) && confirmationText.value.trim() === props.task.title.trim());

function confirmDelete() {
  if (isConfirmed.value) emit('delete');
}
</script>

<template>
  <UiDialog :open="true" :title="t('deleteTask.title')" size="sm" @update:open="emit('close')">
    <div class="delete-task">
      <p>{{ t('deleteTask.question') }}</p>
      <p v-if="task" class="delete-task__name">{{ task.title }}</p>
      <p class="delete-task__warning">{{ t('deleteTask.warning') }}</p>
      <UiField v-slot="field" id="confirm-title" :label="t('deleteTask.confirm', { title: task?.title })">
        <UiInput :id="field.id" v-model="confirmationText" autocomplete="off" @keydown.enter.prevent="confirmDelete" />
      </UiField>
      <p v-if="error" class="delete-task__error" role="alert">{{ error }}</p>
    </div>
    <template #footer>
      <UiButton data-test="cancel" @click="emit('close')">{{ t('form.cancel') }}</UiButton>
      <UiButton data-test="delete" variant="danger" :disabled="!isConfirmed" @click="confirmDelete">{{ t('board.delete') }}</UiButton>
    </template>
  </UiDialog>
</template>

<style scoped>
.delete-task { display: grid; gap: var(--sp-3); }
.delete-task p { margin: 0; }
.delete-task__error { color: var(--st-overdue); font-size: var(--fs-sm); }
.delete-task__name { padding: var(--sp-2) var(--sp-3); border-radius: var(--r-control); background: var(--bg-subtle); font-weight: 600; overflow-wrap: anywhere; }
.delete-task__warning { color: var(--st-overdue); font-size: var(--fs-sm); font-weight: 600; }
</style>
