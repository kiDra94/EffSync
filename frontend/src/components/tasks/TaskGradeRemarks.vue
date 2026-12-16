<script setup>
import { ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { ChevronDown, GraduationCap } from '@lucide/vue';
import UiButton from '@/components/ui/UiButton.vue';
import { useTaskCommentStore } from '@/stores/entities/taskCommentStore';
import { useTaskThread, authorOf, dateOf } from '@/composables/useTaskThread';

// T74, decision Q16 (M27): the teachers' grading remarks on a task; task
// members and staff read them, staff write them (the grade stays on the document)
const props = defineProps({
  taskId: { type: Number, required: true },
  canWrite: { type: Boolean, default: false },
});

const store = useTaskCommentStore();
const { t, locale } = useI18n();
// a 403 means the user isn't a member: the section stays hidden
const visible = ref(true);
// #164 P1: collapsed at first, so it isn't taken for the comment box
const open = ref(false);
const { items: remarks, draft, error, canSend, send } = useTaskThread({
  load: () => store.fetchGradeRemarks(props.taskId),
  add: (text) => store.addGradeRemark(props.taskId, text),
  // keys, translated where shown, so they follow a language switch
  loadError: 'remarks.loadError',
  saveError: 'remarks.saveError',
  onForbidden: () => { visible.value = false; },
});
// a failed load opens the section, so its message shows instead of a count of 0
watch(error, (message) => { if (message) open.value = true; });
</script>

<template>
  <section v-if="visible" class="grade-remarks" aria-labelledby="grade-remarks-title">
    <h4>
      <button type="button" class="remarks-toggle" :aria-expanded="String(open)" aria-controls="grade-remarks-body"
        @click="open = !open">
        <GraduationCap class="remarks-icon" aria-hidden="true" />
        <span id="grade-remarks-title">{{ t('remarks.title') }}</span>
        <span v-if="!error" class="remarks-count num">{{ remarks.length }}</span>
        <ChevronDown class="remarks-chevron" :class="{ 'is-open': open }" aria-hidden="true" />
      </button>
    </h4>
    <div v-if="open" id="grade-remarks-body" class="remarks-body">
      <p id="grade-remarks-hint" class="remarks-hint">{{ t('remarks.hint') }}</p>
      <p v-if="error" class="remarks-error" role="alert">{{ t(error) }}</p>
      <p v-if="!error && remarks.length === 0" class="remarks-empty">{{ t('remarks.none') }}</p>
      <ul v-else class="remark-list">
        <li v-for="remark in remarks" :key="remark.comment_id" class="remark-item">
          <div class="remark-meta">
            <strong>{{ authorOf(remark, t) }}</strong>
            <span class="remark-date num">{{ dateOf(remark, locale) }}</span>
          </div>
          <p class="remark-text">{{ remark.text }}</p>
        </li>
      </ul>
      <form v-if="canWrite" class="remark-form" @submit.prevent="send">
        <label for="grade-remark-input" class="visually-hidden">{{ t('remarks.label') }}</label>
        <textarea id="grade-remark-input" v-model="draft" rows="2" maxlength="5000" :placeholder="t('remarks.placeholder')"
          aria-describedby="grade-remarks-hint"></textarea>
        <UiButton type="submit" variant="secondary" size="sm" :disabled="!canSend">{{ t('remarks.add') }}</UiButton>
      </form>
    </div>
  </section>
</template>

<style scoped src="./task-thread.css"></style>
