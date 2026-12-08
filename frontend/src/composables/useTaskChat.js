import { useRouter } from 'vue-router';
import { useChatStore } from '@/stores/entities/chatStore';

/**
 * T29 (M21): opens a task's chat (created on the first open, with task_id
 * set) and shows it in the chat view; the card, the list and the detail panel
 * share it (#147 FE9 review). Resolves false when it couldn't be opened.
 */
export function useTaskChat() {
    const router = useRouter();
    const chatStore = useChatStore();
    return async (taskId) => {
        try {
            const room = await chatStore.openTaskChat(taskId);
            router.push({ name: 'Chat', query: { room: String(room.room_id) } });
            return true;
        } catch (error) {
            console.error('Task-Chat konnte nicht geöffnet werden:', error);
            return false;
        }
    };
}
