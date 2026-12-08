<script setup>
import { useI18n } from 'vue-i18n';
import UiDialog from '@/components/ui/UiDialog.vue';
import UiButton from '@/components/ui/UiButton.vue';

// asks before a member is removed from a task (out of TaskMembersList, for
// the Definition of done's 800-line limit after M38). #147 FE10: a UiDialog
defineProps({
  member: { type: Object, default: null },
});
const emit = defineEmits(['confirm', 'cancel']);
const { t } = useI18n();
</script>

<template>
  <UiDialog :open="true" :title="t('removeMember.title')" size="sm" @update:open="emit('cancel')">
    <i18n-t keypath="removeMember.question" tag="p" class="remove-member">
      <template #name><strong>{{ member?.firstname }} {{ member?.lastname }}</strong></template>
    </i18n-t>
    <template #footer>
      <UiButton data-test="cancel" @click="emit('cancel')">{{ t('form.cancel') }}</UiButton>
      <UiButton variant="danger" data-test="confirm-remove" @click="emit('confirm')">{{ t('removeMember.confirm') }}</UiButton>
    </template>
  </UiDialog>
</template>

<style scoped>
.remove-member { margin: 0; }
</style>
