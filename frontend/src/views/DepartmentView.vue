<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { Building2 } from '@lucide/vue';
import SchoolCatalog from '@/components/school/SchoolCatalog.vue';
import { useDepartmentStore } from '@/stores/entities/schoolStores';

// GOALS.md M36 (decision D1): departments from the API; #147 FE14: the school
// catalog with the class count, deleted only after typing the exact name
const { t } = useI18n();
const departmentStore = useDepartmentStore();
const fields = computed(() => [{ key: 'name', label: t('departments.name'), required: true }]);
const columns = computed(() => [{ key: 'class_count', label: t('departments.classes') }]);
const texts = computed(() => ({
  title: t('departments.title'), sub: t('departments.sub'), add: t('departments.add'), newTitle: t('departments.add'), editTitle: t('departments.edit'),
  deleteTitle: t('departments.deleteTitle'), emptyTitle: t('departments.emptyTitle'), emptyText: t('departments.emptyText'), search: t('departments.search'),
}));
</script>

<template>
  <SchoolCatalog :store="departmentStore" id-key="department_id" :fields="fields" :columns="columns" :texts="texts" :icon="Building2" confirm-name />
</template>
