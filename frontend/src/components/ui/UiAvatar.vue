<script setup>
import { computed } from 'vue';
import UserAvatar from '@/components/profile/UserAvatar.vue';
import { initials as initialsOf } from '@/utils/initials';

// FE3: the round avatar; the picture or the initials come from UserAvatar (T47)
const props = defineProps({
  name: { type: String, required: true },
  picture: { type: String, default: null },
  size: { type: String, default: 'md', validator: (v) => ['sm', 'md', 'lg'].includes(v) },
});

const initials = computed(() => {
  const parts = props.name.trim().split(/\s+/);
  return initialsOf(parts[0], parts.length > 1 ? parts[parts.length - 1] : '');
});
// the same person always gets the same of the six avatar colors
const tone = computed(() => ([...props.name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % 6) + 1);
</script>

<template>
  <span class="ui-avatar" :class="[`ui-avatar--${size}`, `tone-${tone}`]" :title="name">
    <UserAvatar :picture="picture" :initials="initials" />
  </span>
</template>

<style scoped>
.ui-avatar {
  display: inline-grid;
  flex: none;
  place-items: center;
  width: 32px;
  height: 32px;
  overflow: hidden;
  border-radius: var(--r-full);
  color: var(--text-on-primary);
  font: 600 var(--fs-xs) / 1 var(--font);
  letter-spacing: -0.02em;
}
.ui-avatar--sm { width: 26px; height: 26px; font-size: 11px; }
.ui-avatar--lg { width: 40px; height: 40px; font-size: var(--fs-sm); }
.tone-1 { background: var(--avatar-1); }
.tone-2 { background: var(--avatar-2); }
.tone-3 { background: var(--avatar-3); }
.tone-4 { background: var(--avatar-4); }
.tone-5 { background: var(--avatar-5); }
.tone-6 { background: var(--avatar-6); }
</style>
