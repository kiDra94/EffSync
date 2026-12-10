<script setup>
import { useI18n } from 'vue-i18n';
import { useTaskCommentStore } from '@/stores/entities/taskCommentStore';
import UiButton from '@/components/ui/UiButton.vue';
import { useTaskThread, authorOf, dateOf } from '@/composables/useTaskThread';

// T09, T74, decision Q16 (M27): the task's comments; an @username in the text
// mails that user (the backend's /@(\w+)/ rule)
const props = defineProps({
  taskId: { type: Number, required: true },
});

const store = useTaskCommentStore();
const { t, locale } = useI18n();
const { items: comments, draft, error, canSend, send } = useTaskThread({
  load: () => store.fetchComments(props.taskId),
  add: (content) => store.addComment(props.taskId, content),
  // keys, translated where shown, so they follow a language switch
  loadError: 'comments.loadError',
  saveError: 'comments.saveError',
});

/** The text in plain and @mention parts, rendered without v-html. */
const partsOf = (content) =>
  (content || '').split(/(@\w+)/).filter(Boolean).map((text) => ({ text, mention: /^@\w+$/.test(text) }));
</script>

<template>
  <!-- #147 FE9: the new design; the panel names the section -->
  <section class="task-comments" :aria-label="t('detail.comments')">
    <p v-if="error" class="comments-error" role="alert">{{ t(error) }}</p>
    <p v-if="!error && comments.length === 0" class="comments-empty">{{ t('comments.none') }}</p>
    <ul v-else class="comment-list">
      <li v-for="comment in comments" :key="comment.comment_id" class="comment-item">
        <div class="comment-meta">
          <strong>{{ authorOf(comment, t) }}</strong>
          <span class="comment-date num">{{ dateOf(comment, locale) }}</span>
        </div>
        <p class="comment-text">
          <template v-for="(part, i) in partsOf(comment.content)" :key="i">
            <span v-if="part.mention" class="mention">{{ part.text }}</span>
            <template v-else>{{ part.text }}</template>
          </template>
        </p>
      </li>
    </ul>
    <p id="task-comment-hint" class="comments-hint">{{ t('comments.hint') }}</p>
    <form class="comment-form" @submit.prevent="send">
      <label for="task-comment-input" class="visually-hidden">{{ t('comments.label') }}</label>
      <textarea id="task-comment-input" v-model="draft" rows="2" maxlength="5000" :placeholder="t('comments.placeholder')"
        aria-describedby="task-comment-hint"></textarea>
      <UiButton type="submit" variant="primary" size="sm" :disabled="!canSend">{{ t('comments.send') }}</UiButton>
    </form>
  </section>
</template>

<style scoped src="./task-thread.css"></style>
