<script setup>
import { RouterView } from 'vue-router'
import { useNotificationStore } from '@/stores/notificationStore'
import DeadlineToast from '@/components/notifications/DeadlineToast.vue'

const notificationStore = useNotificationStore()
</script>

<template>
  <!-- Feature #27; #147 FE16: the notices stack in one corner instead of
       lying on top of each other. The region is always there, so a notice
       added to it is read out (FE16 review: a new live region often isn't) -->
  <div class="toasts" role="status" aria-live="polite">
    <TransitionGroup name="toast">
      <DeadlineToast v-for="toast in notificationStore.activeToasts" :key="toast.toastId" :notification="toast" />
    </TransitionGroup>
  </div>

  <RouterView />
</template>

<style scoped>
.toasts { position: fixed; right: var(--sp-4); bottom: var(--sp-4); z-index: 1090; display: flex; flex-direction: column-reverse; gap: var(--sp-2); pointer-events: none; }
.toasts > * { pointer-events: auto; }
.toast-enter-active, .toast-leave-active { transition: opacity var(--dur) var(--ease-out), transform var(--dur) var(--ease-out); }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateX(24px); }
@media (prefers-reduced-motion: reduce) {
  .toast-enter-active, .toast-leave-active { transition: none; }
}
</style>
