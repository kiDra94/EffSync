import { defineStore } from 'pinia';
import { WS_URL } from '@/config/urls';
import { ref, computed } from 'vue';
import { io } from 'socket.io-client';
import { socketAuth, reconnectWithFreshToken } from '@/api/socketAuth';
import { fetchNotificationPage, fetchUnreadCount, markNotificationAsRead, markAllNotificationsAsRead, deleteNotification as apiDeleteNotification } from '@/api/notification';

let notificationSocket = null;

// Stores toast notifications (for the DeadlineToast component)
const activeToasts = ref([]);
// ids for toasts and the notifications made here, unique even within one ms
let localSeq = 0;

/**
 * The bell: the user's notifications page by page, the unread count, marking
 * read and deleting, live updates over the socket, and the toasts.
 */
export const useNotificationStore = defineStore('notification', () => {
    const notifications = ref([]);
    const isLoading = ref(false);
    // #147 FE16: a message key when marking as read or deleting failed
    const actionError = ref('');
    // M37: unread notifications on the pages that aren't loaded
    const unreadOnOlderPages = ref(0);
    const loadedPage = ref(0);
    const totalPages = ref(0);
    const hasMore = computed(() => loadedPage.value < totalPages.value);
    const isUnread = (n) => !n.is_read && !n.read;
    const idOf = (n) => n.notification_id || n.id;

    const sortedNotifications = computed(() => {
        return [...notifications.value].sort((a, b) => {
            const dateA = new Date(a.created_at || a.timestamp);
            const dateB = new Date(b.created_at || b.timestamp);
            return dateB - dateA;
        });
    });

    const unreadNotifications = computed(() => {
        return notifications.value.filter(n => !n.is_read && !n.read);
    });

    const unreadCount = computed(() => {
        return unreadNotifications.value.length + unreadOnOlderPages.value;
    });

    // Feature #27: Deadline & Overdue Notifications

    // #160 (review): the server read some while a page was loading
    let readWhileLoading = false;
    const loadAgainIfRead = () => {
        if (!readWhileLoading) return;
        readWhileLoading = false;
        fetchNotifications();
    };

    async function fetchNotifications() {
        isLoading.value = true;
        try {
            const [response, unreadTotal] = await Promise.all([
                fetchNotificationPage(1),
                fetchUnreadCount().catch((error) => {
                    console.error('Fehler beim Abrufen der ungelesenen Benachrichtigungen:', error);
                    return null;
                }),
            ]);
            notifications.value = response.notifications;
            loadedPage.value = 1;
            totalPages.value = response.meta?.totalPages ?? 1;
            const unreadHere = notifications.value.filter(isUnread).length;
            unreadOnOlderPages.value = unreadTotal === null ? 0 : Math.max(0, unreadTotal - unreadHere);
        } catch (error) {
            console.error('Fehler beim Abrufen der Benachrichtigungen:', error);
        } finally {
            isLoading.value = false;
            loadAgainIfRead();
        }
    }

    // review M37: the next older page, so all notifications stay reachable
    async function loadMore() {
        if (!hasMore.value || isLoading.value) return;
        isLoading.value = true;
        try {
            const response = await fetchNotificationPage(loadedPage.value + 1);
            const known = new Set(notifications.value.map(idOf));
            const added = response.notifications.filter(n => !known.has(idOf(n)));
            notifications.value = [...notifications.value, ...added];
            unreadOnOlderPages.value = Math.max(0, unreadOnOlderPages.value - added.filter(isUnread).length);
            loadedPage.value += 1;
            totalPages.value = response.meta?.totalPages ?? loadedPage.value;
        } catch (error) {
            console.error('Fehler beim Nachladen der Benachrichtigungen:', error);
        } finally {
            isLoading.value = false;
            loadAgainIfRead();
        }
    }

    const find = (notificationId) => notifications.value.find(
        n => n.notification_id === notificationId || n.id === notificationId
    );

    async function markAsRead(notificationId) {
        actionError.value = '';
        try {
            const notification = find(notificationId);
            // one made here (task:locked) isn't on the server
            if (!notification?.local) await markNotificationAsRead(notificationId);
            if (notification) {
                notification.is_read = true;
                notification.read = true;
            }
        } catch (error) {
            console.error('Fehler beim Markieren der Benachrichtigung als gelesen:', error);
            actionError.value = 'notifications.readError';
        }
    }

    // Feature #27: Mark all as read; M37: on the server, so the older pages too
    async function markAllAsRead() {
        // Mark as read locally right away, so the counter drops to 0 immediately
        notifications.value = notifications.value.map((notification) => ({
            ...notification,
            is_read: true,
            read: true,
        }));
        unreadOnOlderPages.value = 0;

        try {
            await markAllNotificationsAsRead();
        } catch (error) {
            console.error('Fehler beim Markieren aller Benachrichtigungen als gelesen:', error);
            // On error, reload so the local state matches the DB again
            await fetchNotifications();
        }
    }

    // Permanently delete a notification via API
    async function deleteNotification(notificationId) {
        actionError.value = '';
        try {
            if (!find(notificationId)?.local) await apiDeleteNotification(notificationId);
            notifications.value = notifications.value.filter(
                n => (n.notification_id || n.id) !== notificationId
            );
        } catch (error) {
            console.error('Fehler beim Löschen der Benachrichtigung:', error);
            actionError.value = 'notifications.deleteError';
        }
    }

    // Delete multiple notifications at once
    async function deleteNotifications(ids) {
        await Promise.all(ids.map(id => deleteNotification(id)));
    }

    // Feature #27: toast notifications for deadlines/overdue
    function addToast(notification) {
        const toastId = ++localSeq;
        const toast = { ...notification, toastId };
        activeToasts.value.push(toast);
        // #147 FE16: the toast closes itself after its time, paused while the
        // pointer or the focus is on it (WCAG 2.2.1), so no timer here
    }

    function removeToast(toastId) {
        activeToasts.value = activeToasts.value.filter(t => t.toastId !== toastId);
    }

    function initSocketListeners() {
        if (!notificationSocket) {
            notificationSocket = io(WS_URL, {
                auth: socketAuth(),
                transports: ['websocket'],
            });
            reconnectWithFreshToken(notificationSocket);
        }

        // Feature #27: Handle deadline notifications
        notificationSocket.off('notification:new').on('notification:new', (newNotification) => {
            const exists = notifications.value.some(
                n => (n.notification_id || n.id) === (newNotification.notification_id || newNotification.id)
            );
            
            if (!exists) {
                notifications.value.unshift(newNotification);
                
                // Show a toast for critical notifications
                if (newNotification.type === 'task_deadline' || newNotification.type === 'task_overdue') {
                    addToast(newNotification);
                }
            }
        });

        // #160: reading a chat room read these on the server (the bell and
        // the sidebar's chat badge count them); the server sends the new
        // unread total, so ones on older pages need no guess (review)
        notificationSocket.off('notifications:read').on('notifications:read', ({ notificationIds = [], unreadCount } = {}) => {
            const ids = new Set(notificationIds.map(Number));
            for (const notification of notifications.value) {
                if (!ids.has(Number(notification.notification_id ?? notification.id))) continue;
                notification.is_read = true;
                notification.read = true;
            }
            if (typeof unreadCount === 'number') {
                unreadOnOlderPages.value = Math.max(0, unreadCount - unreadNotifications.value.length);
            }
            // a page asked for before this read would undo it: load again after it
            if (isLoading.value) readWhileLoading = true;
        });

        // Feature #27: Handle task locked events
        notificationSocket.off('task:locked').on('task:locked', (data) => {
            // #147 FE16: shown in the UI language; the text is the German fallback
            const notification = {
                type: 'task_locked',
                text: `Aufgabe "${data.taskTitle}" wurde automatisch gesperrt.`,
                textKey: 'toast.locked',
                params: { title: data.taskTitle },
                is_read: false,
                notification_id: `local-${++localSeq}`,
                local: true,
                created_at: new Date().toISOString(),
            };
            
            notifications.value.unshift(notification);
            addToast(notification);
        });
    }

    function destroySocketListeners() {
        if (notificationSocket) {
            notificationSocket.off('notification:new');
            notificationSocket.off('notifications:read');
        }
    }

    return {
        notifications,
        isLoading,
        sortedNotifications,
        unreadNotifications,
        unreadCount,
        activeToasts,                 // Feature #27
        actionError,                  // #147 FE16
        fetchNotifications,
        loadMore,                     // M37
        hasMore,                      // M37
        markAsRead,
        markAllAsRead,                // Feature #27
        deleteNotification,
        deleteNotifications,
        addToast,                     // Feature #27
        removeToast,                  // Feature #27
        initSocketListeners,
        destroySocketListeners,
    };
});