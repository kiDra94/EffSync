import { ref } from 'vue';
import { messageText } from '@/utils/serverMessage';

/**
 * #147 FE14: the state of a list page's dialogs, shared by the school pages:
 * the form (`editing`, {} for a new entry) and the delete question
 * (`deleting`), both open until their request is done and showing its error;
 * `busy` while it runs. `save(data)` and `remove(item)` do the requests,
 * `error()` reads the store's error ({ key } or { text }); `onRemoved(item)`
 * runs after a delete. `load(work)` keeps whether loading failed.
 */
export function useCrudDialogs({ save, remove, error, t, onRemoved = () => {} }) {
    const editing = ref(null);
    const deleting = ref(null);
    const busy = ref(false);
    const formError = ref('');
    const deleteError = ref('');
    const loadFailed = ref(false);

    const openForm = (item = {}) => { formError.value = ''; editing.value = item; };
    const askDelete = (item) => { deleteError.value = ''; deleting.value = item; };

    async function submit(data) {
        busy.value = true;
        formError.value = '';
        try {
            await save(data);
            editing.value = null;
        } catch {
            formError.value = messageText(error(), t) || t('school.error.save');
        } finally {
            busy.value = false;
        }
    }

    // the item is taken before the request: the question may close meanwhile
    async function confirmDelete() {
        const item = deleting.value;
        if (!item || busy.value) return;
        busy.value = true;
        deleteError.value = '';
        try {
            await remove(item);
            if (deleting.value === item) deleting.value = null;
            onRemoved(item);
        } catch {
            deleteError.value = messageText(error(), t) || t('school.error.delete');
        } finally {
            busy.value = false;
        }
    }

    async function load(work) {
        loadFailed.value = false;
        try {
            await work();
        } catch {
            loadFailed.value = true;
        }
    }

    return { editing, deleting, busy, formError, deleteError, loadFailed, openForm, askDelete, submit, confirmDelete, load };
}
