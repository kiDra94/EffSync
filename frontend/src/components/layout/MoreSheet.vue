<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useAuthStore } from '@/stores/authStore';
import { navigation, PHONE_TABS } from '@/config/navigation';
import UiDialog from '@/components/ui/UiDialog.vue';

// #147 FE5 (decision Q12): on phones, everything that isn't in the bottom bar
defineProps({ open: { type: Boolean, required: true } });
const emit = defineEmits(['update:open']);

const { t } = useI18n();
const authStore = useAuthStore();
const groups = computed(() => navigation(authStore.userRole)
  .map((group) => ({ ...group, items: group.items.filter((item) => !PHONE_TABS.includes(item.id)) }))
  .filter((group) => group.items.length > 0));
</script>

<template>
  <UiDialog :open="open" :title="t('nav.more')" placement="bottom" @update:open="emit('update:open', $event)">
    <div class="more-sheet">
      <section v-for="group in groups" :key="group.key" :aria-labelledby="`more-${group.key}`">
        <h3 :id="`more-${group.key}`" class="more-sheet__heading">{{ t(group.labelKey) }}</h3>
        <ul class="more-sheet__list">
          <li v-for="item in group.items" :key="item.id">
            <router-link :to="item.to" class="more-sheet__item" @click="emit('update:open', false)">
              <component :is="item.icon" aria-hidden="true" />{{ t(item.labelKey) }}
            </router-link>
          </li>
        </ul>
      </section>
    </div>
  </UiDialog>
</template>

<style scoped>
.more-sheet__heading { margin: var(--sp-3) 0 var(--sp-1); color: var(--text-muted); font-size: var(--fs-xs); font-weight: 600; }
.more-sheet__list { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: var(--sp-1); margin: 0; padding: 0; list-style: none; }
.more-sheet__item {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  min-height: 48px;
  padding: 0 var(--sp-3);
  border-radius: var(--r-control);
  color: var(--text);
  font-weight: 500;
  text-decoration: none;
}
.more-sheet__item:hover { background: var(--bg-hover); color: var(--text); text-decoration: none; }
.more-sheet__item svg { width: 20px; height: 20px; color: var(--text-2); stroke-width: 1.75; }
.more-sheet__item.router-link-active { background: var(--primary-subtle); color: var(--primary-text); }
.more-sheet__item.router-link-active svg { color: var(--primary-text); }
</style>
