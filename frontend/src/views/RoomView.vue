<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { DoorOpen } from '@lucide/vue';
import SchoolCatalog from '@/components/school/SchoolCatalog.vue';
import { useRoomStore } from '@/stores/entities/schoolStores';

// GOALS.md M36: school rooms are managed in the app (T26, 05_…:60); #147 FE14
const { t } = useI18n();
const roomStore = useRoomStore();
const fields = computed(() => [
  { key: 'name', label: t('rooms.name'), required: true },
  { key: 'type', label: t('rooms.type') },
  { key: 'capacity', label: t('rooms.capacity'), type: 'number' },
  { key: 'building', label: t('rooms.building') },
]);
const texts = computed(() => ({
  title: t('rooms.title'), sub: t('rooms.sub'), add: t('rooms.add'), newTitle: t('rooms.add'), editTitle: t('rooms.edit'),
  deleteTitle: t('rooms.deleteTitle'), emptyTitle: t('rooms.emptyTitle'), emptyText: t('rooms.emptyText'), search: t('rooms.search'),
}));
</script>

<template>
  <SchoolCatalog :store="roomStore" id-key="room_id" :fields="fields" :texts="texts" :icon="DoorOpen" />
</template>
