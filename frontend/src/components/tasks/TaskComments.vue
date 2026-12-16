<script setup>
import { computed, nextTick, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useTaskCommentStore } from '@/stores/entities/taskCommentStore';
import { useTaskMemberStore } from '@/stores/entities/taskMemberStore';
import { useAuthStore } from '@/stores/authStore';
import UiButton from '@/components/ui/UiButton.vue';
import MentionList from './MentionList.vue';
import { useTaskThread, authorOf, dateOf } from '@/composables/useTaskThread';
import { mentionAt, matchPeople, insertMention, mentionablePeople } from '@/composables/useMentions';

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

// #164 G15 (P2): the @ autocomplete. The people on the task load with the
// first @ (D3); without them a mention can still be typed by hand.
const memberStore = useTaskMemberStore();
const authStore = useAuthStore();
const LIST_ID = 'task-comment-mentions';
const input = ref(null);
const people = ref([]);
let peopleLoad = null;
// the @word at the caret ({ start, query, caret }) and the highlighted option
const mention = ref(null);
const active = ref(0);
const matches = computed(() => (mention.value ? matchPeople(people.value, mention.value.query) : []));
const listOpen = computed(() => matches.value.length > 0);
const activeId = computed(() => (listOpen.value ? `${LIST_ID}-${matches.value[active.value].user_id}` : undefined));

function loadPeople() {
  const taskId = props.taskId;
  peopleLoad ??= memberStore.fetchMembers(taskId)
    .then((response) => {
      // an answer for a task shown before is dropped
      if (taskId === props.taskId) people.value = mentionablePeople(response?.data, authStore.userId);
    })
    .catch(() => {
      // the next @ tries again
      if (taskId === props.taskId) { people.value = []; peopleLoad = null; }
    });
  return peopleLoad;
}

// the panel stays mounted when another task opens: its people are other ones
watch(() => props.taskId, () => {
  peopleLoad = null;
  people.value = [];
  mention.value = null;
});

/** Finds the @word at the caret after typing or moving the caret. */
function sync(event) {
  const el = event.target;
  const found = mentionAt(el.value, el.selectionStart);
  if (found?.start !== mention.value?.start || found?.query !== mention.value?.query) active.value = 0;
  mention.value = found ? { ...found, caret: el.selectionStart } : null;
  if (found) loadPeople();
}

async function pick(person) {
  const { text, caret } = insertMention(draft.value, mention.value, mention.value.caret, person.username);
  draft.value = text;
  mention.value = null;
  await nextTick();
  input.value?.focus();
  input.value?.setSelectionRange(caret, caret);
}

function onKeydown(event) {
  // an Enter that ends an input method's composition isn't a pick
  if (!listOpen.value || event.isComposing) return;
  const count = matches.value.length;
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    active.value = (active.value + (event.key === 'ArrowDown' ? 1 : -1) + count) % count;
  } else if (event.key === 'Enter' || event.key === 'Tab') {
    event.preventDefault();
    pick(matches.value[active.value]);
  } else if (event.key === 'Escape') {
    // closes the list only; the panel or dialog stays open
    event.preventDefault();
    event.stopPropagation();
    mention.value = null;
  }
}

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
      <div class="comment-input">
        <textarea id="task-comment-input" ref="input" v-model="draft" rows="2" maxlength="5000" :placeholder="t('comments.placeholder')"
          aria-describedby="task-comment-hint" aria-autocomplete="list" :aria-controls="listOpen ? LIST_ID : undefined"
          :aria-activedescendant="activeId" @input="sync" @click="sync" @keyup.left.right.home.end="sync"
          @keydown="onKeydown" @blur="mention = null"></textarea>
        <MentionList v-if="listOpen" :id="LIST_ID" :people="matches" :active="active" @pick="pick" />
      </div>
      <UiButton type="submit" variant="primary" size="sm" :disabled="!canSend">{{ t('comments.send') }}</UiButton>
    </form>
  </section>
</template>

<style scoped src="./task-thread.css"></style>
