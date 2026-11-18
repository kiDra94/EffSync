<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { Search, Moon, Sun } from '@lucide/vue';
import { useSearchStore } from '@/stores/searchStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { useMediaQuery, PHONE_QUERY } from '@/composables/useMediaQuery';
import UiIconButton from '@/components/ui/UiIconButton.vue';
import SearchResults from './SearchResults.vue';
import NotificationMenu from './NotificationMenu.vue';
import AccountMenu from './AccountMenu.vue';
import logoMark from '@/assets/logo-mark.svg';

// #147 FE5: logo, the search (T42, T43), the theme toggle top right
// (06_…:68), the notifications (T44, T45) and the account menu
const { t } = useI18n();
const router = useRouter();
const searchStore = useSearchStore();
const settingsStore = useSettingsStore();
const isPhone = useMediaQuery(PHONE_QUERY);
// the wordmark in two colors, as in the logo
const WORD = ['Eff', 'Sync'];

const searchBox = ref(null);
const searchInput = ref(null);
const searchResults = ref(null);
const showResults = ref(false);

async function onSearchFocus() {
  showResults.value = true;
  await searchStore.ensureLoaded();
}

// M26: a project or task opens itself, a user a direct chat with them
async function openResult(result) {
  showResults.value = false;
  searchStore.clear();
  try {
    router.push(await searchStore.targetOf(result));
  } catch (error) {
    console.error('Suchergebnis konnte nicht geöffnet werden:', error);
  }
}

const typing = (el) => el?.closest?.('input, textarea, select, [contenteditable="true"]');

// "/" focuses the search, unless the user is typing somewhere or a modal
// dialog holds the focus
function onShortcut(event) {
  if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey || typing(event.target)) return;
  if (document.querySelector('[aria-modal="true"]')) return;
  event.preventDefault();
  searchInput.value?.focus();
}

function onOutside(event) {
  if (!searchBox.value?.contains(event.target)) showResults.value = false;
}

onMounted(() => {
  document.addEventListener('keydown', onShortcut);
  document.addEventListener('pointerdown', onOutside);
});
onBeforeUnmount(() => {
  document.removeEventListener('keydown', onShortcut);
  document.removeEventListener('pointerdown', onOutside);
});
</script>

<template>
  <header class="topbar">
    <router-link :to="{ name: 'Dashboard' }" class="brand">
      <!-- the name comes from the image: the wordmark is hidden on phones -->
      <img :src="logoMark" alt="EffSync" width="34" height="28" />
      <span class="brand__word" aria-hidden="true">{{ WORD[0] }}<span>{{ WORD[1] }}</span></span>
    </router-link>

    <div ref="searchBox" class="search" role="search">
      <Search class="search__icon" aria-hidden="true" />
      <input
        ref="searchInput"
        v-model="searchStore.query"
        type="search"
        class="search__input"
        :placeholder="isPhone ? t('topbar.searchShort') : t('topbar.search')"
        :aria-label="t('topbar.searchShort')"
        role="combobox"
        aria-autocomplete="list"
        aria-controls="search-results"
        :aria-expanded="showResults && searchStore.groups.length > 0"
        @focus="onSearchFocus"
        @input="showResults = true"
        @keydown.down.prevent="searchResults?.focusFirst()"
        @keydown.esc="showResults = false"
      />
      <kbd class="search__key" aria-hidden="true">/</kbd>
      <SearchResults v-if="showResults" ref="searchResults" :groups="searchStore.groups"
        @select="openResult" @close="showResults = false; searchInput?.focus()" />
    </div>

    <div class="topbar__actions">
      <UiIconButton data-test="theme-toggle" :label="settingsStore.isDark ? t('theme.toLight') : t('theme.toDark')"
        @click="settingsStore.toggleDark()">
        <Sun v-if="settingsStore.isDark" aria-hidden="true" />
        <Moon v-else aria-hidden="true" />
      </UiIconButton>
      <NotificationMenu />
      <AccountMenu />
    </div>
  </header>
</template>

<style scoped>
.topbar {
  display: flex;
  align-items: center;
  gap: var(--sp-4);
  height: var(--topbar-h);
  padding: 0 var(--sp-4) 0 var(--sp-5);
}
.brand {
  display: flex;
  flex: none;
  align-items: center;
  gap: 10px;
  width: calc(var(--sidebar-w) - var(--sp-5));
  color: var(--primary-text);
  text-decoration: none;
}
.brand:hover { text-decoration: none; }
.brand img { width: auto; height: 28px; }
.brand__word { font-size: var(--fs-xl); font-weight: 700; letter-spacing: -0.02em; }
/* the logo's gray (--brand-gray) misses 4.5:1 as text; --text-muted is the nearest that passes */
.brand__word span { color: var(--text-muted); }
.search { position: relative; flex: 1; max-width: 720px; }
.search__input {
  width: 100%;
  height: 46px;
  padding: 0 var(--sp-10) 0 46px;
  border: 1px solid transparent;
  border-radius: var(--r-full);
  background: var(--bg-hover);
  color: var(--text);
  font: var(--fs-lg) var(--font);
}
.search__input::placeholder { color: var(--text-muted); }
.search__input:focus { border-color: var(--border-strong); background: var(--bg-sheet); box-shadow: var(--shadow-2); outline: none; }
.search__input:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: 2px; }
/* the browser's own clear button would sit on the key hint */
.search__input::-webkit-search-cancel-button { display: none; }
.search__icon { position: absolute; top: 14px; left: 16px; width: 18px; height: 18px; color: var(--text-muted); stroke-width: 1.75; }
.search__key {
  position: absolute;
  top: 12px;
  right: 14px;
  padding: 1px 6px;
  border: 1px solid var(--border-strong);
  border-radius: var(--r-chip);
  background: transparent;
  color: var(--text-muted);
  font: 500 var(--fs-xs) var(--font);
}
.topbar__actions { display: flex; align-items: center; gap: var(--sp-1); margin-left: auto; }
.topbar__actions :deep(svg) { width: 20px; height: 20px; stroke-width: 1.75; }

@media (max-width: 900px) {
  .topbar { gap: var(--sp-2); height: 56px; padding: 0 var(--sp-3); }
  .brand { width: auto; }
  .brand__word { display: none; }
  .search__input { height: 40px; padding-right: var(--sp-4); }
  .search__icon { top: 11px; }
  .search__key { display: none; }
}
@media (max-width: 400px) {
  .search__icon { left: 12px; }
  .search__input { padding-left: 38px; }
}
</style>
