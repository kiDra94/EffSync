<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import { useCrudDialogs } from '@/composables/useCrudDialogs';
import RowActions from '@/components/school/RowActions.vue';
import { useI18n } from 'vue-i18n';
import { Plus, Search } from '@lucide/vue';
import { messageText } from '@/utils/serverMessage';
import UiButton from '@/components/ui/UiButton.vue';
import UiDialog from '@/components/ui/UiDialog.vue';
import UiEmptyState from '@/components/ui/UiEmptyState.vue';
import UiField from '@/components/ui/UiField.vue';
import UiInput from '@/components/ui/UiInput.vue';
import UiNameConfirmDialog from '@/components/ui/UiNameConfirmDialog.vue';
import '@/components/ui/ui-control.css';

/**
 * A school catalog on a store (GOALS.md M36: subjects and rooms; #147 FE14:
 * departments too): the list, create, edit and delete. `fields` are the
 * columns and form inputs, `columns` extra read-only ones, `texts` the page's
 * words in the UI language. Errors show where they happen: in the form, in
 * the delete question, or on the page with a retry.
 */
const props = defineProps({
  store: { type: Object, required: true },
  idKey: { type: String, required: true },
  // [{ key, label, type: 'text' | 'number', required }]
  fields: { type: Array, required: true },
  // [{ key, label }]: shown, not edited (e.g. a department's class count)
  columns: { type: Array, default: () => [] },
  // { title, sub, add, newTitle, editTitle, deleteTitle, emptyTitle, emptyText, search }
  texts: { type: Object, required: true },
  icon: { type: [Object, Function], default: null },
  // delete only after typing the exact name (departments)
  confirmName: { type: Boolean, default: false },
});
const { t } = useI18n();

const isEmpty = (value) => value === '' || value === null || value === undefined;

// numbers are sent as numbers; an emptied optional field is cleared (null)
// when editing and left out when creating (review M36)
const payload = (values, isEdit) => Object.fromEntries(props.fields
  .filter((field) => isEdit || !isEmpty(values[field.key]))
  .map((field) => {
    const value = values[field.key];
    if (isEmpty(value)) return [field.key, null];
    return [field.key, field.type === 'number' ? Number(value) : typeof value === 'string' ? value.trim() : value];
  }));

const crud = useCrudDialogs({
  t,
  error: () => props.store.error,
  save: (values) => {
    const id = values[props.idKey];
    return id ? props.store.edit(id, payload(values, true)) : props.store.add(payload(values, false));
  },
  // e.g. 409: still used by lessons or classes
  remove: (item) => props.store.remove(item[props.idKey]),
});
const { editing, deleting, busy, formError, deleteError, loadFailed } = crud;
const query = ref('');
const fieldErrors = reactive({});

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase();
  return q ? props.store.items.filter((item) => String(item.name ?? '').toLowerCase().includes(q)) : props.store.items;
});
const shown = (value) => (value === null || value === undefined || value === '' ? '–' : value);

function openForm(item = null) {
  Object.keys(fieldErrors).forEach((key) => delete fieldErrors[key]);
  crud.openForm(item ? { ...item } : Object.fromEntries(props.fields.map((field) => [field.key, field.type === 'number' ? null : ''])));
}

function save() {
  for (const field of props.fields) {
    fieldErrors[field.key] = field.required && isEmpty(String(editing.value[field.key] ?? '').trim()) ? t('school.required') : '';
  }
  if (!Object.values(fieldErrors).some(Boolean)) crud.submit(editing.value);
}
const load = () => crud.load(() => props.store.load());
onMounted(load);
</script>

<template>
  <div class="catalog ds">
    <header class="catalog__head">
      <div>
        <h1>{{ texts.title }}</h1>
        <p v-if="texts.sub" class="catalog__sub">{{ texts.sub }}</p>
      </div>
      <UiButton variant="primary" data-test="add" @click="openForm()"><template #icon><Plus aria-hidden="true" /></template>{{ texts.add }}</UiButton>
    </header>

    <div v-if="loadFailed" class="catalog__error" role="alert">
      <span>{{ messageText(store.error, t) || t('school.error.load') }}</span>
      <UiButton size="sm" data-test="retry" @click="load">{{ t('common.retry') }}</UiButton>
    </div>

    <label v-if="store.items.length" class="catalog__search">
      <Search aria-hidden="true" />
      <span class="visually-hidden">{{ texts.search }}</span>
      <input v-model="query" type="search" class="ui-control" :placeholder="texts.search" />
    </label>

    <p v-if="store.loading && !store.items.length" class="catalog__state" role="status">{{ t('school.loading') }}</p>
    <UiEmptyState v-else-if="!store.items.length && !loadFailed" :icon="icon" :title="texts.emptyTitle" :text="texts.emptyText" />
    <p v-else-if="store.items.length && !filtered.length" class="catalog__state">{{ t('school.noMatch') }}</p>
    <div v-else-if="filtered.length" class="catalog__table">
      <table>
        <thead>
          <tr>
            <th v-for="field in fields" :key="field.key" scope="col">{{ field.label }}</th>
            <th v-for="column in columns" :key="column.key" scope="col">{{ column.label }}</th>
            <th scope="col"><span class="visually-hidden">{{ t('documents.col.actions') }}</span></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in filtered" :key="item[idKey]">
            <td v-for="(field, index) in fields" :key="field.key" :data-label="index ? field.label : undefined" :class="{ 'is-name': !index, num: field.type === 'number' }">{{ shown(item[field.key]) }}</td>
            <td v-for="column in columns" :key="column.key" :data-label="column.label" class="num">{{ shown(item[column.key]) }}</td>
            <td class="catalog__actions"><RowActions :name="item.name ?? ''" @edit="openForm(item)" @delete="crud.askDelete(item)" /></td>
          </tr>
        </tbody>
      </table>
    </div>

    <UiDialog v-if="editing" :open="true" :title="editing[idKey] ? texts.editTitle : texts.newTitle" :close-on-backdrop="false" keep-on-field-escape
      @update:open="editing = null">
      <form id="catalog-form" class="catalog__form" novalidate @submit.prevent="save">
        <UiField v-for="field in fields" :id="field.key" :key="field.key" v-slot="slot" :label="field.label" :error="fieldErrors[field.key]">
          <UiInput :id="slot.id" v-model="editing[field.key]" :type="field.type || 'text'" :invalid="slot.invalid" :described-by="slot.describedBy"
            :min="field.type === 'number' ? 1 : undefined" @input="fieldErrors[field.key] = ''" />
        </UiField>
        <p v-if="formError" class="catalog__form-error" role="alert">{{ formError }}</p>
      </form>
      <template #footer>
        <UiButton data-test="cancel" @click="editing = null">{{ t('form.cancel') }}</UiButton>
        <UiButton type="submit" form="catalog-form" variant="primary" :loading="busy">{{ t('form.save') }}</UiButton>
      </template>
    </UiDialog>

    <UiNameConfirmDialog v-if="deleting && confirmName" :title="texts.deleteTitle" :text="t('school.deleteText')" :name="deleting.name ?? ''"
      :busy="busy" :error="deleteError" @confirm="crud.confirmDelete" @close="deleting = null" />
    <UiDialog v-else-if="deleting" :open="true" :title="texts.deleteTitle" size="sm" @update:open="deleting = null">
      <p class="catalog__confirm">{{ t('school.deleteNamedText', { name: deleting.name }) }}</p>
      <p v-if="deleteError" class="catalog__form-error" role="alert">{{ deleteError }}</p>
      <template #footer>
        <UiButton @click="deleting = null">{{ t('form.cancel') }}</UiButton>
        <UiButton variant="danger" data-test="confirm-delete" :loading="busy" @click="crud.confirmDelete">{{ t('school.delete') }}</UiButton>
      </template>
    </UiDialog>
  </div>
</template>

<style scoped>
.catalog { display: grid; gap: var(--sp-4); min-width: 0; color: var(--text); }
.catalog__head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--sp-3); }
.catalog__head h1 { margin: 0; font-size: var(--fs-2xl); font-weight: 650; }
.catalog__sub { margin: 2px 0 0; color: var(--text-muted); }
.catalog__error { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--sp-2); padding: var(--sp-2) var(--sp-3); border-radius: var(--r-control); background: var(--st-overdue-bg); color: var(--st-overdue); font-weight: 600; }
.catalog__search { position: relative; display: block; max-width: 420px; }
.catalog__search svg { position: absolute; top: 50%; left: 12px; width: 16px; height: 16px; color: var(--text-muted); transform: translateY(-50%); pointer-events: none; }
.catalog__search input { padding-left: 36px; }
.catalog__state { margin: 0; color: var(--text-muted); }
.catalog__table { overflow-x: auto; padding: var(--sp-1) var(--sp-3); border: 1px solid var(--border); border-radius: var(--r-card); background: var(--bg-sheet); }
table { width: 100%; border-collapse: collapse; font-size: var(--fs-sm); }
th { padding: var(--sp-2) var(--sp-3); border-bottom: 1px solid var(--border); color: var(--text-muted); font-size: var(--fs-xs); font-weight: 600; text-align: left; }
td { padding: var(--sp-3); border-bottom: 1px solid var(--border); }
tbody tr:last-child td { border-bottom: 0; }
td.is-name { font-weight: 650; }
.catalog__actions { width: 1%; white-space: nowrap; text-align: right; }
.catalog__form { display: grid; gap: var(--sp-4); }
.catalog__form-error { margin: var(--sp-3) 0 0; color: var(--st-overdue); font-size: var(--fs-sm); font-weight: 600; }
.catalog__confirm { margin: 0; overflow-wrap: anywhere; }

/* phones: each entry as a card, the labelled cells under its name */
@media (max-width: 640px) {
  thead { display: none; }
  table, tbody, tr, td { display: block; }
  tr { position: relative; padding: var(--sp-2) 0; border-bottom: 1px solid var(--border); }
  tbody tr:last-child { border-bottom: 0; }
  td { padding: var(--sp-1) var(--sp-2); border: 0; }
  td[data-label] { display: flex; justify-content: space-between; gap: var(--sp-3); }
  td[data-label]::before { content: attr(data-label); color: var(--text-muted); font-size: var(--fs-xs); }
  td.is-name { padding-right: 88px; }
  .catalog__actions { position: absolute; top: var(--sp-1); right: 0; width: auto; }
}
</style>
