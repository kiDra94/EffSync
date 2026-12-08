<script setup>
import { ref, computed, useAttrs } from 'vue';
import { useI18n } from 'vue-i18n';
import { Eye, EyeOff } from '@lucide/vue';
import UiInput from './UiInput.vue';
import { withoutKeys } from '@/utils/withoutKeys';

// #147 FE6 (frames 9-2, 8-2): a password field with an eye button that shows
// the text; the attributes (autocomplete, required, ...) go to the input
defineOptions({ inheritAttrs: false });
defineProps({
  modelValue: { type: String, default: '' },
  id: { type: String, default: undefined },
  invalid: { type: Boolean, default: false },
  describedBy: { type: String, default: undefined },
});
defineEmits(['update:modelValue']);

const { t } = useI18n();
const shown = ref(false);
// class and style place the whole field; the rest belongs to the input
const attrs = useAttrs();
const inputAttrs = computed(() => withoutKeys(attrs, 'class', 'style'));
</script>

<template>
  <div class="ui-password" :class="$attrs.class" :style="$attrs.style">
    <UiInput v-bind="inputAttrs" :id="id" :model-value="modelValue" :type="shown ? 'text' : 'password'" :invalid="invalid"
      :described-by="describedBy" class="ui-password__input" @update:model-value="$emit('update:modelValue', $event)" />
    <button type="button" class="ui-password__eye" :aria-label="shown ? t('password.hide') : t('password.show')"
      :title="shown ? t('password.hide') : t('password.show')" :aria-pressed="shown ? 'true' : 'false'" :aria-controls="id"
      @click="shown = !shown">
      <EyeOff v-if="shown" aria-hidden="true" />
      <Eye v-else aria-hidden="true" />
    </button>
  </div>
</template>

<style scoped>
.ui-password { position: relative; }
.ui-password__input { padding-right: 48px; }
.ui-password__eye {
  position: absolute;
  top: 2px;
  right: 2px;
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border: 0;
  border-radius: var(--r-full);
  background: transparent;
  color: var(--text-2);
  cursor: pointer;
}
.ui-password__eye:hover { background: var(--bg-hover); }
.ui-password__eye svg { width: 18px; height: 18px; stroke-width: 1.75; }
</style>
