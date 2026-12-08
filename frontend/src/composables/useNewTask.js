import { useRouter } from 'vue-router';

/**
 * #147 FE5: "Neue Aufgabe" from anywhere (P1, UC-10): the task list opens
 * the empty task form for /tasks?new=1.
 */
export function useNewTask() {
    const router = useRouter();
    return () => router.push({ name: 'TaskList', query: { new: '1' } });
}
