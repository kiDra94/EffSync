<script setup>
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { Camera, Trash2 } from '@lucide/vue';
import { useAuthStore } from '@/stores/authStore';
import { serverMessage, messageText } from '@/utils/serverMessage';
import UserAvatar from '@/components/profile/UserAvatar.vue';

// T47, decision Q8c (M27): change or remove the own profile picture; the
// server checks the content again (magic bytes, at most 1 MB). #147 FE16:
// the new design in both languages; errors are { key } or { text }
defineProps({
  initials: { type: String, default: '' },
});
const MAX_BYTES = 1024 * 1024;
const TYPES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/bmp'];
const { t } = useI18n();
const authStore = useAuthStore();
const busy = ref(false);
const error = ref(null);

async function run(action) {
  busy.value = true;
  error.value = null;
  try {
    await action();
  } catch (e) {
    error.value = serverMessage(e) ? { text: serverMessage(e) } : { key: 'avatar.saveError' };
  } finally {
    busy.value = false;
  }
}

function onChoose(event) {
  const file = event.target.files?.[0];
  // the same file can be chosen again after an error
  event.target.value = '';
  if (!file) return;
  if (!TYPES.includes(file.type)) {
    error.value = { key: 'avatar.wrongType' };
    return;
  }
  if (file.size > MAX_BYTES) {
    error.value = { key: 'avatar.tooBig' };
    return;
  }
  return run(() => authStore.uploadAvatar(file));
}
</script>

<template>
  <div class="ds avatar-editor">
    <div class="avatar-large" aria-hidden="true">
      <UserAvatar :picture="authStore.profilePicture" :initials="initials" />
    </div>
    <div class="avatar-editor__side">
      <!-- the page's name and role, beside the picture (FE16 screenshots) -->
      <slot />
      <div class="avatar-actions">
        <label class="avatar-change" :class="{ disabled: busy }">
          <Camera :size="16" aria-hidden="true" />{{ t('avatar.change') }}
          <input type="file" accept="image/png,image/jpeg,image/gif,image/webp,image/bmp" :disabled="busy"
            class="visually-hidden" @change="onChoose" />
        </label>
        <button v-if="authStore.profilePicture" type="button" class="avatar-remove" :disabled="busy"
          @click="run(() => authStore.deleteAvatar())">
          <Trash2 :size="16" aria-hidden="true" />{{ t('avatar.remove') }}
        </button>
      </div>
      <p class="avatar-editor__hint">{{ t('avatar.hint') }}</p>
      <p v-if="error" class="avatar-error" role="alert">{{ messageText(error, t) }}</p>
    </div>
  </div>
</template>

<style scoped>
.avatar-editor { display: flex; flex-wrap: wrap; align-items: center; gap: var(--sp-4); }
.avatar-large { display: grid; flex: none; place-items: center; width: 96px; height: 96px; overflow: hidden; border-radius: var(--r-full); background: var(--primary); color: var(--text-on-primary); font-size: var(--fs-xl); font-weight: 700; }
.avatar-large :deep(img) { width: 100%; height: 100%; object-fit: cover; }
.avatar-editor__side { display: grid; flex: 1; gap: var(--sp-1); min-width: 0; }
.avatar-actions { margin-top: var(--sp-2); }
.avatar-actions { display: flex; flex-wrap: wrap; gap: var(--sp-2); }
.avatar-change, .avatar-remove { display: inline-flex; align-items: center; gap: 6px; height: 32px; padding: 0 var(--sp-3); border: 1px solid var(--border-strong); border-radius: var(--r-control); background: var(--bg-sheet); color: var(--text); font: 600 var(--fs-sm) var(--font); cursor: pointer; }
.avatar-change:hover, .avatar-remove:hover { background: var(--bg-subtle); }
.avatar-change:focus-within, .avatar-remove:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: 2px; }
.avatar-change.disabled, .avatar-remove:disabled { opacity: 0.6; cursor: default; }
.avatar-remove { color: var(--st-overdue); }
.avatar-editor__hint { margin: 0; font-size: var(--fs-xs); color: var(--text-muted); }
.avatar-error { margin: 0; font-size: var(--fs-sm); color: var(--st-overdue); }
</style>
