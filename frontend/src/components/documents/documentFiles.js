// The documents page's file rules and labels (Definition of done: out of
// DocumentView.vue). The backend checks the upload again (M19).

import { i18n, intlLocale } from '@/i18n';

const MAX_FILE_SIZE = 25 * 1024 * 1024;
const ALLOWED_EXTENSIONS = [
  'pdf', 'jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp',
  'doc', 'docx', 'odt', 'rtf', 'txt', 'md', 'csv',
  'xls', 'xlsx', 'ppt', 'pptx', 'ods', 'odp',
];
/**
 * #174 SR4 (SECURITY_REVIEW.md Vuln 3): the only types a file opens as in a
 * tab. A blob: tab runs on the app's origin, so HTML or SVG there would run
 * script as the reader; everything not listed is downloaded.
 */
const PREVIEW_TYPES = {
  'application/pdf': 'application/pdf',
  'image/png': 'image/png',
  'image/jpeg': 'image/jpeg',
  'image/gif': 'image/gif',
  'image/webp': 'image/webp',
  'image/bmp': 'image/bmp',
  'text/plain': 'text/plain',
  'text/markdown': 'text/plain',
  'text/csv': 'text/plain',
};

/**
 * #147 FE9: why a file can't be uploaded, as a message key (upload.*), or ''
 * when it can.
 */
export function fileProblem(file) {
  if (!file) return 'upload.chooseFile';
  if (file.size > MAX_FILE_SIZE) return 'upload.tooLarge';
  const extension = file.name.split('.').pop()?.toLowerCase();
  if (!extension || !ALLOWED_EXTENSIONS.includes(extension)) return 'upload.badType';
  return '';
}


/** The type a file opens as in a tab, or null when it is downloaded. */
export function previewType(mimeType) {
  const base = String(mimeType ?? '').split(';')[0].trim().toLowerCase();
  return PREVIEW_TYPES[base] ?? null;
}

/** Whether the browser can show the file itself. */
export const isPreviewable = (mimeType) => previewType(mimeType) !== null;

/** #147 FE13: the kind of file as a message key (documents.kind.*). */
export function simpleType(mime = '') {
  const m = String(mime || '').toLowerCase();
  if (m.includes('pdf')) return 'documents.kind.pdf';
  if (m.includes('word') || m.includes('opendocument.text') || m.includes('rtf')) return 'documents.kind.text';
  if (m.includes('excel') || m.includes('spreadsheetml') || m.includes('csv') || m.includes('opendocument.spreadsheet')) return 'documents.kind.sheet';
  if (m.includes('powerpoint') || m.includes('presentationml') || m.includes('opendocument.presentation')) return 'documents.kind.slides';
  if (m.startsWith('image/')) return 'documents.kind.image';
  if (m.includes('text')) return 'documents.kind.plain';
  return 'documents.kind.file';
}

export function formatBytes(bytes) {
  const size = Number(bytes || 0);
  if (size === 0) return '0 Bytes';
  const units = ['Bytes', 'KB', 'MB', 'GB'];
  const index = Math.min(Math.floor(Math.log(size) / Math.log(1024)), units.length - 1);
  return `${(size / 1024 ** index).toFixed(index === 0 ? 0 : 2)} ${units[index]}`;
}

/** #147 FE13: date and time in the UI language; '' without a date. */
export function formatDate(date, language = i18n.global.locale.value) {
  if (!date) return '';
  return new Intl.DateTimeFormat(intlLocale(language), {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  }).format(new Date(date));
}

/** #147 FE13: a day ("18.11.2026", "18 Nov 2026") in the UI language; '' without a date. */
export function formatDay(date, language = i18n.global.locale.value) {
  return date ? new Intl.DateTimeFormat(intlLocale(language), { dateStyle: 'medium' }).format(new Date(date)) : '';
}

/** First and last name of a user record; '' without one. */
export const personName = (user) => [user?.firstname, user?.lastname].filter(Boolean).join(' ');

export const uploaderLabel = (document) =>
  document.uploader?.full_name || document.uploader?.username || '';

// written out, so check:i18n sees every key in use
const ROLE_KEYS = { student: 'role.student', teacher: 'role.teacher', admin: 'role.admin', superuser: 'role.superuser' };

/** The uploader's role as a message key. */
export function uploaderRole(document) {
  return ROLE_KEYS[String(document.uploader?.role || '').toLowerCase()] ?? 'documents.someone';
}

/** The grade's state for a chip: a message key, its values and the chip's tone. */
export function gradeSummary(document) {
  if (document.grade) return { key: 'documents.grade.value', params: { grade: document.grade }, tone: 'done' };
  if (document.feedback) return { key: 'documents.grade.feedback', params: {}, tone: 'done' };
  return document.is_gradeable
    ? { key: 'documents.grade.open', params: {}, tone: 'soon' }
    : { key: 'documents.grade.none', params: {}, tone: 'todo' };
}

/** The file name the server sends (RFC 5987 first), else the fallback. */
export function fileNameFromResponse(response, fallbackName) {
  const disposition = response.headers?.['content-disposition'] || '';
  const encodedMatch = disposition.match(/filename\*=UTF-8''([^;]+)/i);
  if (encodedMatch?.[1]) return decodeURIComponent(encodedMatch[1]);
  const plainMatch = disposition.match(/filename="?([^"]+)"?/i);
  return plainMatch?.[1] || fallbackName;
}

/**
 * Opens a downloaded file in a new tab, or saves it when that is blocked or
 * its type isn't one to show (#174 SR4); true when it opened. The tab gets a
 * blob of its own with the allowed type, whatever the answer said.
 * Without 'noopener' in the features, because with it window.open always
 * returns null and every file was downloaded as well (review); the tab is
 * cut off from this page by hand instead.
 */
export function openBlob(blob, fileName) {
  const type = previewType(blob?.type);
  if (!type) {
    saveBlob(blob, fileName);
    return false;
  }
  const objectUrl = URL.createObjectURL(new Blob([blob], { type }));
  const newWindow = window.open(objectUrl, '_blank');
  if (newWindow) {
    newWindow.opener = null;
  } else {
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = fileName;
    link.click();
  }
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
  return Boolean(newWindow);
}

export function saveBlob(blob, fileName) {
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = fileName;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1_000);
}

/**
 * #147 FE10 review: the document list out of the store's answer (a plain
 * list, `{ data }` or `{ data: { data } }`), and a task's submissions in it
 * by `linked_task_ids`; shared by the detail panel and the grading dialog.
 */
export const documentList = (answer) => [answer?.data?.data, answer?.data, answer].find(Array.isArray) ?? [];
export const submissionsOf = (documents, taskId) => documents.filter((doc) => (doc.linked_task_ids ?? []).includes(taskId));

/** #147 follow-up: the documents page's filters, all off, newest first. */
export const NO_DOCUMENT_FILTERS = Object.freeze({ query: '', task: 'all', grade: 'all', sort: 'newest' });

const isGraded = (doc) => Boolean(doc.grade || doc.feedback);
const SORTS = {
  newest: (a, b) => new Date(b.created_at) - new Date(a.created_at),
  oldest: (a, b) => new Date(a.created_at) - new Date(b.created_at),
  name: (a, b) => String(a.name ?? '').localeCompare(String(b.name ?? ''), undefined, { sensitivity: 'base' }),
  size: (a, b) => (b.file_size ?? 0) - (a.file_size ?? 0),
};

/**
 * The documents that match the search (name), the task ('all', 'none' or a
 * task id) and the grade state ('all', 'graded', 'open': gradeable and not
 * graded yet), in the chosen order. In the browser, on the loaded list.
 */
export function filterDocuments(documents, { query = '', task = 'all', grade = 'all', sort = 'newest' } = {}) {
  const needle = query.trim().toLowerCase();
  return documents
    .filter((doc) => !needle || String(doc.name ?? '').toLowerCase().includes(needle))
    .filter((doc) => {
      const linked = doc.linked_task_ids ?? [];
      if (task === 'all') return true;
      if (task === 'none') return linked.length === 0;
      return linked.some((id) => String(id) === String(task));
    })
    .filter((doc) => {
      if (grade === 'graded') return isGraded(doc);
      if (grade === 'open') return Boolean(doc.is_gradeable) && !isGraded(doc);
      return true;
    })
    .slice()
    .sort(SORTS[sort] ?? SORTS.newest);
}
