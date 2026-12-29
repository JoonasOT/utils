import type { FixedArray } from "../array.utils.js";

function* iota(max?: number) {
  let i = 0;
  while (max === undefined || i < max) {
    yield i++;
  }
}

function* random(distribution: () => number = Math.random) {
  while (true) yield distribution();
}

export const generator = {
  iota,
  random,
};

export class Window<T, S extends number = number> {
  private readonly buffer: T[] = [];

  constructor(public readonly size: S) {}

  pop() {
    return this.buffer.shift();
  }

  push(val: T) {
    this.buffer.push(val);
    if (this.buffer.length > this.size) this.pop();
    return undefined;
  }

  sliding() {
    return structuredClone(this.buffer);
  }

  fixedSize() {
    if (this.buffer.length !== this.size) return undefined;

    return structuredClone(this.buffer) as FixedArray<T, S>;
  }
}
