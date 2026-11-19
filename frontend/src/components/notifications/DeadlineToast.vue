<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { AlarmClock, Bell, Lock, TriangleAlert, X } from '@lucide/vue';
import { useNotificationStore } from '@/stores/notificationStore';
import { notificationText } from '@/utils/notifications';

// Feature #27: a short notice for a deadline, an overdue task or a locked
// task. #147 FE16: the new design in both languages; it closes itself after
// its time but waits while the pointer or the focus is on it (WCAG 2.2.1)
const props = defineProps({
  notification: { type: Object, required: true },
  duration: { type: Number, default: 5000 },
});
const { t } = useI18n();
const store = useNotificationStore();

const KINDS = {
  task_overdue: { tone: 'overdue', icon: TriangleAlert, title: 'toast.overdue' },
  task_deadline: { tone: 'soon', icon: AlarmClock, title: 'toast.deadline' },
  task_locked: { tone: 'locked', icon: Lock, title: 'toast.lockedTitle' },
};
const kind = computed(() => KINDS[props.notification.type] ?? { tone: 'info', icon: Bell, title: 'toast.info' });
const text = computed(() => notificationText(props.notification, t));

const paused = ref(false);
let hovered = false;
let focused = false;
let remaining = props.duration;
let startedAt = 0;
let timer = null;

function close() {
  clearTimeout(timer);
  timer = null;
  store.removeToast(props.notification.toastId);
}
function start() {
  startedAt = Date.now();
  timer = setTimeout(close, remaining);
}
function pause() {
  if (!timer) return;
  clearTimeout(timer);
  timer = null;
  remaining = Math.max(0, remaining - (Date.now() - startedAt));
  paused.value = true;
}
function resume() {
  if (hovered || focused || timer) return;
  paused.value = false;
  start();
}
const onEnter = () => { hovered = true; pause(); };
const onLeave = () => { hovered = false; resume(); };
const onFocusIn = () => { focused = true; pause(); };
const onFocusOut = (event) => {
  if (event.currentTarget?.contains?.(event.relatedTarget)) return;
  focused = false;
  resume();
};

onMounted(start);
onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
  <div class="ds toast" :class="[`is-${kind.tone}`, { 'is-paused': paused }]" :style="{ '--toast-duration': `${duration}ms` }"
    @mouseenter="onEnter" @mouseleave="onLeave" @focusin="onFocusIn" @focusout="onFocusOut">
    <!-- read out through App.vue's live region -->
    <div class="toast__body">
      <span class="toast__icon" aria-hidden="true"><component :is="kind.icon" :size="18" /></span>
      <div class="toast__text">
        <p class="toast__title">{{ t(kind.title) }}</p>
        <p class="toast__message">{{ text }}</p>
      </div>
    </div>
    <button type="button" class="toast__close" :aria-label="t('common.close')" :title="t('common.close')" @click="close">
      <X :size="16" aria-hidden="true" />
    </button>
    <div class="toast__progress" aria-hidden="true"></div>
  </div>
</template>

<style scoped>
.toast { position: relative; display: flex; align-items: flex-start; gap: var(--sp-2); width: min(380px, calc(100vw - 2 * var(--sp-4))); padding: var(--sp-3) var(--sp-2) var(--sp-3) var(--sp-3); overflow: hidden; border: 1px solid var(--border); border-left: 4px solid var(--toast-tone, var(--primary)); border-radius: var(--r-card); background: var(--bg-sheet); box-shadow: var(--shadow-3); color: var(--text); }
.toast.is-overdue { --toast-tone: var(--st-overdue); --toast-tone-bg: var(--st-overdue-bg); }
.toast.is-soon { --toast-tone: var(--st-soon); --toast-tone-bg: var(--st-soon-bg); }
.toast.is-locked { --toast-tone: var(--text-2); --toast-tone-bg: var(--bg-subtle); }
.toast.is-info { --toast-tone: var(--primary); --toast-tone-bg: var(--primary-subtle); }
.toast__body { display: flex; flex: 1; gap: var(--sp-3); min-width: 0; }
.toast__icon { display: grid; flex: none; place-items: center; width: 32px; height: 32px; border-radius: var(--r-full); background: var(--toast-tone-bg); color: var(--toast-tone); }
.toast__text { min-width: 0; }
.toast__title { margin: 0; font-size: var(--fs-sm); font-weight: 700; }
.toast__message { margin: 2px 0 0; font-size: var(--fs-sm); color: var(--text-2); overflow-wrap: anywhere; }
.toast__close { display: grid; flex: none; place-items: center; width: 32px; height: 32px; padding: 0; border: 0; border-radius: var(--r-full); background: none; color: var(--text-muted); cursor: pointer; }
.toast__close:hover { background: var(--bg-subtle); color: var(--text); }
.toast__close:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: 0; }
.toast__progress { position: absolute; left: 0; bottom: 0; width: 100%; height: 3px; background: var(--toast-tone); transform-origin: left; animation: toast-time var(--toast-duration) linear forwards; }
.toast.is-paused .toast__progress { animation-play-state: paused; }
@keyframes toast-time { from { transform: scaleX(1); } to { transform: scaleX(0); } }
@media (prefers-reduced-motion: reduce) { .toast__progress { display: none; } }
</style>
