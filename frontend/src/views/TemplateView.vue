<script setup>
import { onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { Copy, Plus } from '@lucide/vue';
import { useTemplateStore } from '@/stores/entities/templateStore';
import { serverMessage } from '@/utils/serverMessage';
import UiButton from '@/components/ui/UiButton.vue';
import UiEmptyState from '@/components/ui/UiEmptyState.vue';
import TemplateList from '@/components/templates/TemplateList.vue';
import TemplateForm from '@/components/templates/TemplateForm.vue';
import UiNameConfirmDialog from '@/components/ui/UiNameConfirmDialog.vue';

// The task templates (T110, M18, decision H2): name and description; the task
// form prefills from them. #147 FE13: cards, the form and the delete question
// as dialogs, an empty state; errors inline instead of alert()
const { t } = useI18n();
const templateStore = useTemplateStore();
const editing = ref(null);
const deleting = ref(null);
const saving = ref(false);
const loading = ref(true);
const loadFailed = ref(false);
// errors of the open dialog, shown in it (FE13 review)
const formError = ref('');
const deleteError = ref('');
const removing = ref(false);

async function load() {
  loading.value = true;
  loadFailed.value = false;
  try {
    await templateStore.getTemplates();
  } catch {
    loadFailed.value = true;
  } finally {
    loading.value = false;
  }
}
onMounted(load);
const open = (template) => { formError.value = ''; editing.value = template; };
const askDelete = (template) => { deleteError.value = ''; deleting.value = template; };

// `editing`: {} for a new template, the template itself for an existing one
async function save(template) {
  saving.value = true;
  formError.value = '';
  try {
    if (template.template_id) await templateStore.editTemplate(template.template_id, template);
    else await templateStore.addTemplate(template);
    editing.value = null;
  } catch (error) {
    formError.value = serverMessage(error) ?? t('templates.saveError');
  } finally {
    saving.value = false;
  }
}

// the question stays open until the request is done (FE13 review)
async function remove() {
  removing.value = true;
  deleteError.value = '';
  try {
    await templateStore.removeTemplate(deleting.value.template_id);
    deleting.value = null;
  } catch (error) {
    deleteError.value = serverMessage(error) ?? t('templates.deleteError');
  } finally {
    removing.value = false;
  }
}
</script>

<template>
  <div class="templates ds">
    <header class="templates__head">
      <div>
        <h1>{{ t('templates.page') }}</h1>
        <p class="templates__sub">{{ t('templates.sub') }}</p>
      </div>
      <UiButton variant="primary" data-test="new-template" @click="open({})"><template #icon><Plus aria-hidden="true" /></template>{{ t('templates.new') }}</UiButton>
    </header>

    <p v-if="loading" class="templates__state" role="status">{{ t('templates.loading') }}</p>
    <div v-else-if="loadFailed" class="templates__message" role="alert">
      <span>{{ t('templates.loadError') }}</span>
      <UiButton size="sm" data-test="retry" @click="load">{{ t('common.retry') }}</UiButton>
    </div>
    <UiEmptyState v-else-if="!templateStore.templates?.length" :icon="Copy" :title="t('templates.emptyTitle')" :text="t('templates.emptyText')">
      <UiButton variant="primary" @click="open({})">{{ t('templates.first') }}</UiButton>
    </UiEmptyState>
    <TemplateList v-else :templates="templateStore.templates" @edit="open" @delete="askDelete" />

    <TemplateForm v-if="editing" :template="editing.template_id ? editing : null" :saving="saving" :server-error="formError" @save="save" @close="editing = null" />
    <!-- deleting needs the exact name, as a task (T109) -->
    <UiNameConfirmDialog v-if="deleting" :title="t('templates.deleteTitle')" :text="t('templates.deleteText')" :name="deleting.name ?? ''"
      :busy="removing" :error="deleteError" @confirm="remove" @close="deleting = null" />
  </div>
</template>

<style scoped>
.templates { display: grid; gap: var(--sp-4); min-width: 0; color: var(--text); }
.templates__head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--sp-3); }
.templates__head h1 { margin: 0; font-size: var(--fs-2xl); font-weight: 650; }
.templates__sub { margin: 2px 0 0; color: var(--text-muted); }
.templates__message { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--sp-2); margin: 0; padding: var(--sp-2) var(--sp-3); border-radius: var(--r-control); background: var(--st-overdue-bg); color: var(--st-overdue); font-weight: 600; }
.templates__state { margin: 0; color: var(--text-muted); }
</style>
