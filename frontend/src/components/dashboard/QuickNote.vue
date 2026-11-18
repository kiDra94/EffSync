<script setup>
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useNoteStore } from '@/stores/entities/noteStore';
import UiPanel from '@/components/ui/UiPanel.vue';
import UiInput from '@/components/ui/UiInput.vue';
import UiButton from '@/components/ui/UiButton.vue';

// #147 FE7 (frame 1-2): a thought straight into the notes (private use, PRODUCT.md)
const { t } = useI18n();
const noteStore = useNoteStore();
const text = ref('');
const saving = ref(false);
const result = ref(null);

async function save() {
  const description = text.value.trim();
  if (!description) return;
  saving.value = true;
  result.value = null;
  try {
    // the note's title is stored as written, in the language of the moment
    await noteStore.addNote({ title: t('dashboard.quickNoteTitle'), description });
    text.value = '';
    result.value = 'saved';
  } catch (error) {
    console.error('Fehler beim Speichern der schnellen Notiz:', error);
    result.value = 'failed';
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <UiPanel :title="t('dashboard.quickNote')">
    <form class="quick-note" @submit.prevent="save">
      <UiInput v-model="text" :aria-label="t('dashboard.quickNote')" :placeholder="t('dashboard.quickNotePlaceholder')" maxlength="500" />
      <UiButton type="submit" :loading="saving">{{ t('dashboard.save') }}</UiButton>
    </form>
    <p v-if="result === 'saved'" class="quick-note__ok" role="status">{{ t('dashboard.quickNoteSaved') }}</p>
    <p v-if="result === 'failed'" class="quick-note__error" role="alert">{{ t('dashboard.quickNoteError') }}</p>
  </UiPanel>
</template>

<style scoped>
.quick-note { display: flex; gap: var(--sp-2); }
.quick-note > :first-child { flex: 1; }
.quick-note__ok, .quick-note__error { margin: var(--sp-2) 0 0; font-size: var(--fs-sm); }
.quick-note__ok { color: var(--st-done); }
.quick-note__error { color: var(--st-overdue); }
</style>
