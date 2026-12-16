import { apiClient } from '@/api/httpClient';
import { normalizeEntity, normalizeEntities } from '@/config/api.config';

const ROOMS_ENDPOINT = '/chat-rooms';
const MESSAGES_ENDPOINT = (roomId) => `${ROOMS_ENDPOINT}/${roomId}/messages`;
const ID_KEY = 'room_id';
const MSG_ID_KEY = 'message_id';

/** The user's chat rooms, normalized by room id. */
export const fetchRooms = async () => {
    const response = await apiClient.get(ROOMS_ENDPOINT);
    const rooms = response.data?.data ?? response.data;
    return normalizeEntities(rooms, ID_KEY);
};

/** A room's messages, normalized by message id. */
export const fetchMessages = async (roomId) => {
    const response = await apiClient.get(MESSAGES_ENDPOINT(roomId));
    const messages = response.data?.data ?? response.data;
    return normalizeEntities(messages, MSG_ID_KEY);
};

/** Creates a room of one's own. */
export const createRoom = async (roomData) => {
    const response = await apiClient.post(ROOMS_ENDPOINT, roomData);
    return normalizeEntity(response.data, ID_KEY);
};

/**
 * The direct chat with this user; the server finds or creates it (T113, M21).
 */
export const openDirectChat = async (userId) => {
    const response = await apiClient.post(`${ROOMS_ENDPOINT}/direct`, { user_id: userId });
    return normalizeEntity(response.data, ID_KEY);
};

/** The task's chat; the server finds or creates it (T29, M21). */
export const openTaskChat = async (taskId) => {
    const response = await apiClient.post(`${ROOMS_ENDPOINT}/task/${taskId}`);
    return normalizeEntity(response.data, ID_KEY);
};

/** The class's chat; the server finds or creates it (T29, M21). */
export const openClassChat = async (classId) => {
    const response = await apiClient.post(`${ROOMS_ENDPOINT}/class/${classId}`);
    return normalizeEntity(response.data, ID_KEY);
};

/** #147 FE12 (decision K12): with an attachment, file_path is "document:<id>". */
export const sendMessageRest = async (roomId, content, filePath = null) => {
    const response = await apiClient.post(MESSAGES_ENDPOINT(roomId), filePath ? { message: content, file_path: filePath } : { message: content });
    return response.data;
};

/**
 * #160: the room read up to the newest message this client shows (P1); the
 * server caps it at the room's newest and never moves it back.
 */
export const markRoomRead = async (roomId, messageId) => {
    const response = await apiClient.post(`${ROOMS_ENDPOINT}/${roomId}/read`, messageId ? { message_id: messageId } : {});
    return response.data;
};

/** Changes the text of an own message. */
export const editMessage = async (messageId, content) => {
    const response = await apiClient.patch(`${ROOMS_ENDPOINT}/messages/${messageId}`, { message: content });
    return normalizeEntity(response.data, MSG_ID_KEY);
};

/** Deletes an own message. */
export const deleteMessage = async (messageId) => {
    const response = await apiClient.delete(`${ROOMS_ENDPOINT}/messages/${messageId}`);
    return response.data;
};

/** Adds a user to the room. */
export const addMember = async (roomId, userId) => {
    const response = await apiClient.post(`${ROOMS_ENDPOINT}/${roomId}/members`, { userId });
    return response.data;
};

/** The people the chat offers to write to. */
export const fetchAllUsers = async () => {
    const response = await apiClient.get('/users/for-chat');
    const users = response.data?.data ?? response.data;
    return users;
};