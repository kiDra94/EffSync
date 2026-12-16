// #164 G15 (decision P2): the @ autocomplete of the comment box. The backend
// mails every /@(\w+)/ match, so only such usernames are offered.

const MENTIONABLE = /^\w+$/;
const MAX_SHOWN = 8;

/**
 * The `@word` being typed at the caret: its start (the @) and the letters after
 * it, or null. An @ inside a word (an e-mail address) starts no mention.
 */
export function mentionAt(text, caret) {
  const before = (text ?? '').slice(0, caret);
  const match = /(^|[^\w@])@(\w*)$/.exec(before);
  if (!match) return null;
  return { start: before.length - match[2].length - 1, query: match[2] };
}

/** The people whose username or name starts with the query, at most 8. */
export function matchPeople(people, query) {
  const q = (query ?? '').toLowerCase();
  const starts = (value) => (value ?? '').toLowerCase().startsWith(q);
  return people
    .filter((p) => starts(p.username) || starts(p.firstname) || starts(p.lastname))
    .slice(0, MAX_SHOWN);
}

/** Puts "@username " in place of the @word; gives the new text and caret. */
export function insertMention(text, mention, caret, username) {
  const inserted = `@${username} `;
  const rest = text.slice(caret).replace(/^\w*/, '').replace(/^ /, '');
  return {
    text: text.slice(0, mention.start) + inserted + rest,
    caret: mention.start + inserted.length,
  };
}

/**
 * The people on a task, from GET /tasks/:id/members (creator, assignee and
 * members): one entry each, without the writer (D2) and without usernames
 * the backend couldn't mention (D3).
 */
export function mentionablePeople(members, myId) {
  const seen = new Set();
  const people = [];
  for (const member of members ?? []) {
    const user = member.user ?? member.users ?? {};
    const id = user.user_id ?? member.user_id;
    if (id == null || seen.has(id) || String(id) === String(myId)) continue;
    if (!MENTIONABLE.test(user.username ?? '')) continue;
    seen.add(id);
    people.push({ user_id: id, username: user.username, firstname: user.firstname ?? '', lastname: user.lastname ?? '' });
  }
  return people;
}
