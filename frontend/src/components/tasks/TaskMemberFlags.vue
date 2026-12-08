<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

// a member's rights on the task (T99, decision I4, M38): R lists the members,
// W adds and removes them, X changes their flags; editable for an X holder.
// #147 FE9: the letters explain themselves in a tooltip, in both languages
defineProps({
  member: { type: Object, required: true },
  editable: { type: Boolean, default: false },
  // a change is on its way: the next one waits
  busy: { type: Boolean, default: false },
});
// the flag's bit and the checkbox, which goes back if the change fails
const emit = defineEmits(['change']);
const { t } = useI18n();
const FLAGS = computed(() => [
  { bit: 4, label: 'R', name: t('members.flag.read'), title: t('members.flag.readHint') },
  { bit: 2, label: 'W', name: t('members.flag.write'), title: t('members.flag.writeHint') },
  { bit: 1, label: 'X', name: t('members.flag.execute'), title: t('members.flag.executeHint') },
]);
</script>

<template>
  <div class="member-flags">
    <span v-for="flag in FLAGS" :key="flag.bit" class="flag" :class="{ on: (member.flags & flag.bit) !== 0 }"
      :title="flag.title" :aria-label="`${flag.name}: ${(member.flags & flag.bit) !== 0 ? t('members.flag.yes') : t('members.flag.no')}`">{{ flag.label }}</span>
  </div>
  <div v-if="editable" class="flag-editor">
    <label v-for="flag in FLAGS" :key="flag.bit" :title="flag.title">
      <input type="checkbox" :checked="(member.flags & flag.bit) !== 0" :disabled="busy"
        :aria-label="`${member.firstname} ${member.lastname}: ${flag.name}`"
        @change="emit('change', flag.bit, $event.target)" />
      {{ flag.label }}
    </label>
  </div>
</template>

<style scoped>
.member-flags, .flag-editor { display: inline-flex; gap: 4px; }
.flag { display: inline-grid; place-items: center; width: 24px; height: 24px; border-radius: var(--r-chip); background: var(--bg-subtle); color: var(--text-muted); font: 600 var(--fs-xs) var(--font); }
.flag.on { background: var(--primary-subtle); color: var(--primary-text); }
.flag-editor label { display: inline-flex; align-items: center; gap: 2px; padding: 2px 6px; border-radius: var(--r-chip); background: var(--bg-subtle); font: 600 var(--fs-xs) var(--font); cursor: pointer; }
.flag-editor input { accent-color: var(--primary); }
</style>
