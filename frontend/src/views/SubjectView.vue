<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { BookOpen } from '@lucide/vue';
import SchoolCatalog from '@/components/school/SchoolCatalog.vue';
import { useSubjectStore } from '@/stores/entities/schoolStores';

// GOALS.md M36: subjects are managed in the app (T26, 05_…:60); #147 FE14
const { t } = useI18n();
const subjectStore = useSubjectStore();
const fields = computed(() => [
  { key: 'name', label: t('subjects.name'), required: true },
  { key: 'short_name', label: t('subjects.short') },
]);
const texts = computed(() => ({
  title: t('subjects.title'), sub: t('subjects.sub'), add: t('subjects.add'), newTitle: t('subjects.add'), editTitle: t('subjects.edit'),
  deleteTitle: t('subjects.deleteTitle'), emptyTitle: t('subjects.emptyTitle'), emptyText: t('subjects.emptyText'), search: t('subjects.search'),
}));
</script>

<template>
  <SchoolCatalog :store="subjectStore" id-key="subject_id" :fields="fields" :texts="texts" :icon="BookOpen" />
</template>
