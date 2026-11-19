<script setup>
import { nextTick, ref, useId, watch, onBeforeUnmount } from 'vue';
import { X } from '@lucide/vue';
import { useI18n } from 'vue-i18n';
import UiIconButton from './UiIconButton.vue';

// FE3 (C7): a modal dialog. The focus moves in, stays in (Tab wraps), and goes
// back to where it came from; Escape, the close button and the backdrop close it.
const props = defineProps({
  open: { type: Boolean, required: true },
  title: { type: String, required: true },
  size: { type: String, default: 'md', validator: (v) => ['sm', 'md', 'lg'].includes(v) },
  closeOnBackdrop: { type: Boolean, default: true },
  // #147 FE5: 'bottom' is a sheet along the bottom edge (the phone "Mehr" sheet)
  placement: { type: String, default: 'center', validator: (v) => ['center', 'bottom'].includes(v) },
  // #147 FE10 review: a form dialog stays open on Escape from a field, so a
  // half-written text isn't lost (as the detail panel, FE9)
  keepOnFieldEscape: { type: Boolean, default: false },
});
const emit = defineEmits(['update:open']);

const { t } = useI18n();
const titleId = `dialog-${useId()}`;
const panel = ref(null);
let returnFocusTo = null;

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
const focusables = () => [...(panel.value?.querySelectorAll(FOCUSABLE) ?? [])];

function close() {
  emit('update:open', false);
}

function onKeydown(event) {
  if (event.key === 'Escape') {
    if (props.keepOnFieldEscape && event.target.closest?.('textarea, input, select, [contenteditable="true"]')) return;
    event.stopPropagation();
    close();
    return;
  }
  if (event.key !== 'Tab') return;
  const items = focusables();
  if (!items.length) return;
  const first = items[0];
  const last = items[items.length - 1];
  // the panel itself or anything outside the list (e.g. after a click on text)
  if (!items.includes(document.activeElement)) {
    event.preventDefault();
    (event.shiftKey ? last : first).focus();
  } else if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

watch(() => props.open, async (open) => {
  if (open) {
    returnFocusTo = document.activeElement;
    await nextTick();
    // the first control of the content, else the close button
    const items = focusables();
    (items.find((el) => !el.closest('.ui-dialog__head')) ?? items[0] ?? panel.value)?.focus();
  } else if (returnFocusTo && document.contains(returnFocusTo)) {
    returnFocusTo.focus();
    returnFocusTo = null;
  }
}, { immediate: true });

onBeforeUnmount(() => {
  if (props.open && returnFocusTo && document.contains(returnFocusTo)) returnFocusTo.focus();
});
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="ui-dialog-backdrop ds" :class="`ui-dialog-backdrop--${placement}`" @mousedown.self="closeOnBackdrop && close()">
      <div
        ref="panel"
        class="ui-dialog"
        :class="[`ui-dialog--${size}`, `ui-dialog--${placement}`]"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="titleId"
        tabindex="-1"
        @keydown="onKeydown"
      >
        <header class="ui-dialog__head">
          <h2 :id="titleId" class="ui-dialog__title">{{ title }}</h2>
          <UiIconButton :label="t('common.close')" size="sm" @click="close"><X /></UiIconButton>
        </header>
        <div class="ui-dialog__body"><slot /></div>
        <footer v-if="$slots.footer" class="ui-dialog__foot"><slot name="footer" /></footer>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.ui-dialog-backdrop {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: grid;
  place-items: center;
  padding: var(--sp-4);
  background: var(--bg-overlay);
}
.ui-dialog {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-height: calc(100dvh - 2 * var(--sp-4));
  border-radius: var(--r-sheet);
  background: var(--bg-sheet);
  color: var(--text);
  box-shadow: var(--shadow-3);
}
.ui-dialog:focus { outline: none; }
.ui-dialog--sm { max-width: 420px; }
.ui-dialog--md { max-width: 560px; }
.ui-dialog--lg { max-width: 760px; }
.ui-dialog__head { display: flex; align-items: center; gap: var(--sp-3); padding: var(--sp-4) var(--sp-4) var(--sp-2) var(--sp-6); }
.ui-dialog__title { flex: 1; margin: 0; font-size: var(--fs-xl); font-weight: 650; }
.ui-dialog__body { overflow-y: auto; padding: var(--sp-2) var(--sp-6) var(--sp-6); }
.ui-dialog__foot { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: var(--sp-2); padding: var(--sp-4) var(--sp-6); border-top: 1px solid var(--border); }
.ui-dialog-backdrop--bottom { place-items: end center; padding: 0; }
.ui-dialog--bottom { max-width: 640px; border-radius: var(--r-sheet) var(--r-sheet) 0 0; padding-bottom: env(safe-area-inset-bottom); }
@media (max-width: 600px) {
  .ui-dialog-backdrop { place-items: end stretch; padding: 0; }
  .ui-dialog { max-height: 92dvh; border-radius: var(--r-sheet) var(--r-sheet) 0 0; }
  .ui-dialog__head, .ui-dialog__body, .ui-dialog__foot { padding-left: var(--sp-4); padding-right: var(--sp-4); }
}
</style>
