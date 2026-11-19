<script setup>
import { computed, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { Check, Search } from '@lucide/vue';
import { useChatStore } from '@/stores/entities/chatStore';
import { useAuthStore } from '@/stores/authStore';
import UiAvatar from '@/components/ui/UiAvatar.vue';
import { fullName } from '@/utils/chat';
import '@/components/ui/ui-control.css';

// #147 FE12: the people a chat can be started with (GET /users/for-chat),
// searchable; one is picked (direct) or several are ticked (group)
const props = defineProps({
  multiple: { type: Boolean, default: false },
  modelValue: { type: Array, default: () => [] },
});
const emit = defineEmits(['update:modelValue', 'pick']);
const { t } = useI18n();
const chatStore = useChatStore();
const authStore = useAuthStore();
const people = ref([]);
const loading = ref(true);
const failed = ref(false);
const query = ref('');

onMounted(async () => {
  try {
    // a chat with oneself makes no sense: the signed-in user isn't offered
    people.value = ((await chatStore.getUsers()) ?? []).filter((p) => Number(p.user_id) !== Number(authStore.userId));
  } catch {
    failed.value = true;
  } finally {
    loading.value = false;
  }
});

const shown = computed(() => {
  const q = query.value.trim().toLowerCase();
  return people.value.filter((p) => !q || [p.firstname, p.lastname, p.username].some((v) => v?.toLowerCase().includes(q)));
});
const isPicked = (person) => props.modelValue.includes(person.user_id);
function choose(person) {
  if (!props.multiple) return emit('pick', person);
  emit('update:modelValue', isPicked(person) ? props.modelValue.filter((id) => id !== person.user_id) : [...props.modelValue, person.user_id]);
}
</script>

<template>
  <div class="people">
    <label class="people__search">
      <Search aria-hidden="true" />
      <span class="visually-hidden">{{ t('chat.findPerson') }}</span>
      <input v-model="query" type="search" class="ui-control" :placeholder="t('chat.findPerson')" />
    </label>
    <p v-if="loading" class="people__state" role="status">{{ t('chat.loadingPeople') }}</p>
    <p v-else-if="failed" class="people__state is-error" role="alert">{{ t('chat.peopleError') }}</p>
    <p v-else-if="!shown.length" class="people__state">{{ t('chat.noPeople') }}</p>
    <ul v-else class="people__list">
      <li v-for="person in shown" :key="person.user_id">
        <button type="button" class="people__item" :class="{ 'is-picked': multiple && isPicked(person) }"
          :aria-pressed="multiple ? (isPicked(person) ? 'true' : 'false') : undefined" @click="choose(person)">
          <UiAvatar :name="fullName(person)" size="sm" />
          <span class="people__name">{{ fullName(person) }}<small>{{ person.username }}</small></span>
          <Check v-if="multiple && isPicked(person)" class="people__check" aria-hidden="true" />
        </button>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.people { display: grid; gap: var(--sp-3); }
.people__search { position: relative; display: block; }
.people__search svg { position: absolute; top: 50%; left: 12px; width: 16px; height: 16px; color: var(--text-muted); transform: translateY(-50%); pointer-events: none; }
.people__search input { padding-left: 36px; }
.people__state { margin: 0; color: var(--text-muted); font-size: var(--fs-sm); }
.people__state.is-error { color: var(--st-overdue); }
.people__list { display: grid; gap: 2px; max-height: 320px; margin: 0; padding: 0; overflow-y: auto; list-style: none; }
.people__item { display: flex; align-items: center; gap: var(--sp-3); width: 100%; min-height: 48px; padding: var(--sp-1) var(--sp-2); border: 0; border-radius: var(--r-control); background: none; color: var(--text); font: inherit; text-align: left; cursor: pointer; }
.people__item:hover { background: var(--bg-hover); }
.people__item:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: -2px; }
.people__item.is-picked { background: var(--primary-subtle); }
.people__name { display: grid; flex: 1; min-width: 0; font-weight: 600; }
.people__name small { color: var(--text-muted); font-size: var(--fs-xs); font-weight: 400; }
.people__check { width: 18px; height: 18px; color: var(--primary-text); }
</style>
