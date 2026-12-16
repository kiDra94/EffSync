export function bare(): number {
  return 1;
}

export class Plain {}

export interface Shape {
  /** documented member, but the interface itself is not */
  size: number;
}

export type Id = number;

export enum Colour {
  Red,
}

export const arrow = () => 2;

export const limit = 3;

// not exported: no comment needed
function hidden() {
  return bare();
}
hidden();
