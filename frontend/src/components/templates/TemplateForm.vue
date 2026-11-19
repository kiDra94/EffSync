<script setup>
import { reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import UiDialog from '@/components/ui/UiDialog.vue';
import UiField from '@/components/ui/UiField.vue';
import UiInput from '@/components/ui/UiInput.vue';
import UiTextarea from '@/components/ui/UiTextarea.vue';
import UiButton from '@/components/ui/UiButton.vue';

// T110 (M18, decision H2): a template is a name and a description; the task
// form prefills from it. #147 FE13: a UiDialog in both languages
const props = defineProps({
  template: { type: Object, default: null },
  saving: { type: Boolean, default: false },
  // a save error from the page, shown in the dialog (FE13 review)
  serverError: { type: String, default: '' },
});
const emit = defineEmits(['save', 'close']);
const { t } = useI18n();

const form = reactive({ name: props.template?.name ?? '', description: props.template?.description ?? '' });
const errors = reactive({ name: '' });

function save() {
  errors.name = form.name.trim() ? '' : t('templates.nameNeeded');
  if (errors.name) return;
  emit('save', {
    name: form.name.trim(),
    description: form.description.trim(),
    ...(props.template?.template_id && { template_id: props.template.template_id }),
  });
}
</script>

<template>
  <UiDialog :open="true" :title="template?.template_id ? t('templates.editTitle') : t('templates.newTitle')" :close-on-backdrop="false" keep-on-field-escape
    @update:open="emit('close')">
    <form id="template-form" class="template-form" novalidate @submit.prevent="save">
      <UiField v-slot="field" id="name" :label="t('templates.name')" :error="errors.name">
        <UiInput :id="field.id" v-model="form.name" :invalid="field.invalid" :described-by="field.describedBy" maxlength="120" @input="errors.name = ''" />
      </UiField>
      <UiField v-slot="field" id="description" :label="t('templates.description')" :help="t('templates.descriptionHint')">
        <UiTextarea :id="field.id" v-model="form.description" :rows="5" :described-by="field.describedBy" />
      </UiField>
      <p v-if="serverError" class="template-form__error" role="alert">{{ serverError }}</p>
    </form>
    <template #footer>
      <UiButton @click="emit('close')">{{ t('form.cancel') }}</UiButton>
      <UiButton type="submit" form="template-form" variant="primary" :loading="saving">{{ template?.template_id ? t('form.save') : t('templates.create') }}</UiButton>
    </template>
  </UiDialog>
</template>

<style scoped>
.template-form { display: grid; gap: var(--sp-4); }
.template-form__error { margin: 0; color: var(--st-overdue); font-size: var(--fs-sm); font-weight: 600; }
</style>
