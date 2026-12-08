/** A copy of an object without the given keys (#147 FE6). */
export const withoutKeys = (object, ...keys) =>
    Object.fromEntries(Object.entries(object ?? {}).filter(([key]) => !keys.includes(key)));
