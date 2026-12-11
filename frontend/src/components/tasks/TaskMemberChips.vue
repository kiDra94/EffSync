<script setup>
import { useI18n } from 'vue-i18n';
import { X } from '@lucide/vue';
import UiAvatar from '@/components/ui/UiAvatar.vue';
import UiIconButton from '@/components/ui/UiIconButton.vue';
import { personLabel } from '@/utils/people';

// the members chosen for a new task, as chips that can be removed
// (Definition of done: out of TaskForm). #147 FE17: the shared avatar (same
// tone and picture as on the cards) and icon button, named after the person
defineProps({
  members: { type: Array, required: true },
});
const emit = defineEmits(['remove']);
const { t } = useI18n();

const nameOf = (member) => `${member.firstname} ${member.lastname}`;
</script>

<template>
  <ul class="selected-members-chips">
    <li v-for="member in members" :key="member.user_id" class="member-chip" :title="personLabel(member)">
      <span class="chip-avatar" aria-hidden="true"><UiAvatar :name="nameOf(member)" :picture="member.profile_picture ?? null" size="sm" /></span>
      <span class="chip-name">{{ nameOf(member) }}</span>
      <UiIconButton class="chip-remove" size="sm" :label="t('form.removeMember', { name: nameOf(member) })"
        @click="emit('remove', member.user_id)"><X aria-hidden="true" /></UiIconButton>
    </li>
  </ul>
</template>

<style scoped>
.selected-members-chips { display: flex; flex-wrap: wrap; gap: var(--sp-2); margin: var(--sp-3) 0 0; padding: 0; list-style: none; }
.member-chip { display: inline-flex; align-items: center; gap: var(--sp-2); max-width: 100%; padding: 2px 2px 2px 4px; border: 1px solid var(--border); border-radius: var(--r-full); background: var(--bg-subtle); font-size: var(--fs-sm); }
.chip-avatar { display: flex; flex: none; }
.chip-name { max-width: 160px; overflow: hidden; color: var(--text); font-weight: 500; text-overflow: ellipsis; white-space: nowrap; }
.chip-remove { flex: none; color: var(--text-muted); }
</style>
