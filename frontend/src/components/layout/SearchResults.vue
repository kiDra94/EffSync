<script setup>
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { FolderKanban, SquareCheckBig, UserRound, NotebookPen, Copy } from '@lucide/vue';

// T43 (FA-53, M26): the global search's results, grouped by category; a
// listbox of named groups that works with the arrow keys, Enter and Escape.
// #147 FE5: Lucide icons per type, texts from the message files
defineProps({
  groups: { type: Array, required: true },
  // the id the search input points at with aria-controls
  listId: { type: String, default: 'search-results' },
});
const emit = defineEmits(['select', 'close']);

const { t } = useI18n();
const ICONS = { project: FolderKanban, task: SquareCheckBig, user: UserRound, note: NotebookPen, template: Copy };

const list = ref(null);
const options = () => [...(list.value?.querySelectorAll('[role="option"]') ?? [])];

/** The search input hands over with ArrowDown. */
function focusFirst() {
  options()[0]?.focus();
}

function onKeydown(event, result) {
  const all = options();
  const at = all.indexOf(event.currentTarget);
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    all[Math.min(at + 1, all.length - 1)]?.focus();
  } else if (event.key === 'ArrowUp') {
    event.preventDefault();
    all[Math.max(at - 1, 0)]?.focus();
  } else if (event.key === 'Enter') {
    event.preventDefault();
    emit('select', result);
  } else if (event.key === 'Escape') {
    emit('close');
  }
}

defineExpose({ focusFirst });
</script>

<template>
  <div v-if="groups.length > 0" :id="listId" ref="list" class="search-results" role="listbox"
    :aria-label="t('search.results')">
    <div v-for="group in groups" :key="group.key" class="search-group" role="group"
      :aria-labelledby="`${listId}-${group.key}`">
      <div :id="`${listId}-${group.key}`" class="search-group-label" role="presentation">{{ t(group.labelKey) }}</div>
      <div v-for="result in group.items" :id="`${listId}-${result.type}-${result.id}`"
        :key="`${result.type}-${result.id}`" class="search-result-item" role="option" tabindex="-1"
        aria-selected="false" @click="emit('select', result)" @keydown="onKeydown($event, result)">
        <component :is="ICONS[result.type] ?? SquareCheckBig" class="result-icon" aria-hidden="true" />
        <div class="result-text">
          <span class="result-label">{{ result.label }}</span>
          <span class="result-sub">{{ result.subKey ? t(result.subKey) : result.sub }}</span>
        </div>
      </div>
      <div v-if="group.more > 0" class="search-more" role="presentation">{{ t('search.more', { n: group.more }) }}</div>
    </div>
  </div>
</template>

<style scoped>
.search-results {
  position: absolute;
  top: calc(100% + var(--sp-2));
  left: 0;
  z-index: 40;
  width: 100%;
  max-height: min(420px, 70dvh);
  overflow-y: auto;
  border: 1px solid var(--border);
  border-radius: var(--r-card);
  background: var(--bg-sheet);
  box-shadow: var(--shadow-3);
}
.search-group + .search-group { border-top: 1px solid var(--border); }
.search-group-label { padding: var(--sp-3) var(--sp-4) var(--sp-1); color: var(--text-muted); font-size: var(--fs-xs); font-weight: 600; }
.search-result-item {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  padding: var(--sp-2) var(--sp-4);
  cursor: pointer;
  transition: background-color var(--dur-fast) var(--ease-out);
}
.search-result-item:hover,
.search-result-item:focus { background: var(--bg-hover); }
.search-result-item:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: -2px; }
.result-icon { flex: none; width: 18px; height: 18px; color: var(--text-2); stroke-width: 1.75; }
.result-text { display: flex; flex-direction: column; min-width: 0; }
.result-label { color: var(--text); font-size: var(--fs-sm); overflow-wrap: anywhere; }
.result-sub { color: var(--text-muted); font-size: var(--fs-xs); }
.search-more { padding: 2px var(--sp-4) var(--sp-2); color: var(--text-muted); font-size: var(--fs-xs); }
</style>
