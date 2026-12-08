<script setup>
import CalendarChip from '@/components/calendar/CalendarChip.vue';

// one day's tasks in the week and day views, a drop target for moving a task
// to that day (manual check M28: in sight above the time grid). #147 FE11:
// the calendar's chips with their time
defineProps({
  dateKey: { type: String, required: true },
  events: { type: Array, required: true },
  drag: { type: Object, required: true },
});
const emit = defineEmits(['open-task']);
</script>

<template>
  <div
    class="cal-tasks"
    :class="{ 'drag-over': drag.dragOverDate === dateKey }"
    @dragover.prevent="drag.overDate(dateKey)"
    @dragleave="drag.leaveDate(dateKey)"
    @drop.prevent="drag.dropOnDate(dateKey)"
  >
    <CalendarChip v-for="event in events" :key="event.id" :event="event" :date-key="dateKey" :drag="drag" show-time
      @open="emit('open-task', $event)" />
  </div>
</template>

<style scoped>
.cal-tasks { display: grid; align-content: start; gap: 4px; min-width: 0; min-height: 40px; padding: 4px; border-right: 1px solid var(--border); }
.cal-tasks:last-child { border-right: 0; }
.cal-tasks.drag-over { background: var(--primary-subtle); box-shadow: inset 0 0 0 2px var(--primary); }
</style>
