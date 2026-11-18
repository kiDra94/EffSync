/** The one rule for initials (FE3 review): first letters of first and last name, or "?". */
export function initials(firstname, lastname) {
    const letters = [firstname, lastname].map((part) => (part || '').trim()[0] ?? '').join('').toUpperCase();
    return letters || '?';
}
