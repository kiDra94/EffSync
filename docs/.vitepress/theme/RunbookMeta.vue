<script setup lang="ts">
import { computed } from 'vue';
import { useData } from 'vitepress';

// #180 (OPS_DOCS_GOALS.md, E4): a runbook's owner and the day it was last
// walked through on a real stack, above its text
const { frontmatter } = useData();
const owner = computed(() => frontmatter.value.owner as string | undefined);
// YAML reads an unquoted 2026-12-15 as a Date, and the page data carries it
// as 2026-12-15T00:00:00.000Z
const checked = computed(() => {
  const raw = frontmatter.value.lastChecked;
  const value = raw instanceof Date ? raw.toISOString() : String(raw ?? '');
  return /^(\d{4}-\d{2}-\d{2})(T00:00:00(\.000)?Z)?$/.exec(value)?.[1] ?? null;
});
</script>

<template>
  <p v-if="owner" class="runbook-meta">
    <span><strong>Owner:</strong> {{ owner }}</span>
    <span v-if="checked"><strong>Last checked:</strong> <time :datetime="checked">{{ checked }}</time></span>
    <span v-else class="runbook-meta__pending"><strong>Last checked:</strong> not walked through yet</span>
  </p>
</template>

<style scoped>
.runbook-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 20px;
  margin: 0 0 16px;
  padding: 8px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  font-size: 14px;
  color: var(--vp-c-text-2);
}
.runbook-meta__pending { color: var(--vp-c-warning-1); }
</style>
