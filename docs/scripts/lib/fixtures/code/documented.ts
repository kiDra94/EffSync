/** Says hello. */
export function hello(): string {
  return "hello";
}

/** A service; its methods need no comment of their own. */
export class Greeter {
  greet(): string {
    return hello();
  }
}

/** A name. */
export type Name = string;

/** An arrow function with its comment on the variable. */
export const shout = (text: string) => text.toUpperCase();

/** An API object: its members need no comment of their own. */
export const greetingsApi = {
  list: () => [hello()],
};
