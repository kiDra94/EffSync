import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { STATUSES } from '@/config/taskStatus';
import { subtaskSummary, taskRights } from '@/utils/tasks';
import { useTaskChat } from './useTaskChat';

/**
 * #147 FE8: the menu of a task on the board (card) and in the list (row):
 * the moves to the other columns, the keyboard path of drag and drop, and
 * the actions of the role. T100 (M16): Erledigt only at 100 %.
 * `emit` receives ('move', task, status) and ('action', id, task).
 */
export function useTaskActions(props, emit) {
    const { t } = useI18n();
    const router = useRouter();
    const openChat = useTaskChat();
    const isTeacher = computed(() => ['teacher', 'admin', 'superuser'].includes(props.role));
    const rights = computed(() => taskRights(props.task, props.userId, props.role, props.tasks));
    const hasSubtasks = computed(() => Boolean(subtaskSummary(props.task, props.tasks)));

    const items = computed(() => [
        // #174 SR5: only who may change the status is offered the moves
        ...(rights.value.status ? STATUSES : []).map((status) => ({
            id: `status:${status.id}`,
            label: t('board.moveTo', { status: t(status.labelKey) }),
            disabled: status.id === props.task.status || (status.id === 'COMPLETED' && (props.task.progress ?? 0) < 100),
        })),
        ...(rights.value.edit ? [{ id: 'edit', label: t('board.edit') }] : []),
        ...(rights.value.edit && hasSubtasks.value && !props.task.parent_task_id ? [{ id: 'rule', label: t('board.rule') }] : []),
        ...(isTeacher.value ? [{ id: 'grade', label: t('board.grade') }] : []),
        ...(props.role === 'student' ? [{ id: 'upload', label: t('board.upload') }] : []),
        { id: 'chat', label: t('board.chat') },
        ...(rights.value.delete ? [{ id: 'delete', label: t('board.delete'), danger: true }] : []),
    ]);

    async function select(id) {
        if (id.startsWith('status:')) emit('move', props.task, id.slice(7));
        else if (id === 'chat') await openChat(props.task.task_id);
        else if (id === 'upload') router.push({ name: 'DocumentList', query: { taskId: String(props.task.task_id) } });
        else emit('action', id, props.task);
    }

    return { items, select };
}
