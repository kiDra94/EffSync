<script setup>
import { useI18n } from 'vue-i18n';
import UiAvatar from '@/components/ui/UiAvatar.vue';

// #164 G15 (P2): the people the comment box offers after an @. The focus stays
// in the textarea (aria-activedescendant points here), so a click must not
// take it: mousedown is prevented.
defineProps({
  id: { type: String, required: true },
  people: { type: Array, required: true },
  active: { type: Number, default: 0 },
});
const emit = defineEmits(['pick']);
const { t } = useI18n();

const optionId = (id, person) => `${id}-${person.user_id}`;
const nameOf = (person) => `${person.firstname} ${person.lastname}`.trim();
</script>

<template>
  <ul :id="id" class="mention-list" role="listbox" :aria-label="t('comments.mentionList')">
    <li v-for="(person, i) in people" :id="optionId(id, person)" :key="person.user_id" role="option"
      :aria-selected="String(i === active)" class="mention-option" :class="{ 'is-active': i === active }"
      @mousedown.prevent @click="emit('pick', person)">
      <span aria-hidden="true"><UiAvatar :name="nameOf(person)" size="sm" /></span>
      <span class="mention-name">{{ nameOf(person) }}</span>
      <span class="mention-username">{{ `@${person.username}` }}</span>
    </li>
  </ul>
</template>

<style scoped>
.mention-list { position: absolute; z-index: 5; left: 0; right: 0; top: 100%; max-height: 260px; margin: var(--sp-1) 0 0; padding: var(--sp-1); overflow-y: auto; list-style: none; border: 1px solid var(--border); border-radius: var(--r-control); background: var(--bg-sheet); box-shadow: var(--shadow-2); }
.mention-option { display: flex; align-items: center; gap: var(--sp-2); padding: var(--sp-1) var(--sp-2); border-radius: var(--r-chip); color: var(--text); font-size: var(--fs-sm); cursor: pointer; }
.mention-option.is-active, .mention-option:hover { background: var(--primary-subtle); }
.mention-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mention-username { margin-left: auto; color: var(--text-muted); font-size: var(--fs-xs); }
</style>
