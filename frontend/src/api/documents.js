import { apiClient } from '@/api/httpClient';
import { normalizeEntity, normalizeEntities } from '@/config/api.config';

const ENDPOINT = '/documents';
const ID_KEY = 'document_id';

/** The visible documents; with a task id only that task's (#153 FG2, GET /documents?task_id=). */
export const fetchDocuments = async ({ taskId } = {}) => {
  const response = await apiClient.get(ENDPOINT, { params: taskId ? { task_id: taskId } : undefined });
  const documents = response.data?.data ?? response.data;
  return normalizeEntities(documents, ID_KEY);
};

/** #147 FE12: one document's data (name, size), e.g. for a chat attachment's card. */
export const fetchDocument = async (document_id) => {
  const response = await apiClient.get(`${ENDPOINT}/${document_id}`);
  return normalizeEntity(response.data?.data ?? response.data, ID_KEY);
};

/** Uploads a file, handed in for the task when a task id is given. */
export const uploadDocument = async (file, taskId) => {
  const formData = new FormData();
  formData.append('file', file);
  if (taskId !== undefined && taskId !== null && taskId !== '') {
    formData.append('taskId', String(taskId));
  }

  const response = await apiClient.post(`${ENDPOINT}/upload`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return normalizeEntity(response.data, ID_KEY);
};

/** Gives the document a new file name. */
export const renameDocument = async (document_id, name) => {
  const response = await apiClient.patch(`${ENDPOINT}/${document_id}`, { name });
  return normalizeEntity(response.data, ID_KEY);
};

/** Grades a submission: the grade and the feedback. */
export const gradeDocument = async (document_id, payload) => {
  const response = await apiClient.patch(`${ENDPOINT}/${document_id}/grade`, payload);
  return normalizeEntity(response.data, ID_KEY);
};

/** @public grade overview for GradesView, GOALS.md M27 (UC-13) */
export const fetchMyGrades = async () => {
  const response = await apiClient.get(`${ENDPOINT}/my-grades`);
  const grades = response.data?.data ?? response.data;
  return normalizeEntities(grades, ID_KEY);
};

/** Deletes the document. */
export const deleteDocument = async (document_id) => {
  const response = await apiClient.delete(`${ENDPOINT}/${document_id}`);
  return response.data;
};

/** The file itself, as a blob response. */
export const fetchDocumentBinary = async (document_id) => {
  return apiClient.get(`${ENDPOINT}/${document_id}/download`, {
    responseType: 'blob',
  });
};