/**
 * #147 FE6: the text of a NestJS validation answer (400): `message` is a list
 * or a text, German from the backend (decision L3). Null without one.
 */
export function serverMessage(error) {
    const message = error?.response?.data?.message;
    if (Array.isArray(message)) return message.join(' ') || null;
    return typeof message === 'string' && message.length > 0 ? message : null;
}

/**
 * The text of a message kept as `{ key }` (translated with t, so it follows a
 * language switch) or `{ text }` (from the server); '' without one.
 */
export function messageText(message, t) {
    if (!message) return '';
    return message.key ? t(message.key) : message.text;
}
