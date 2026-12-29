import { BaseIterTools } from "./base-iter.utils.js";

const foldOp =
  <T>(op: (a: number, b: number) => T) =>
  (acc: undefined | number, val: number) =>
    acc === undefined ? val : op(acc, val);

export class NumericIterTools<T extends number> extends BaseIterTools<T> {
  mean() {
    const { sum, count } = this.fold(
      { count: 0, sum: 0 },
      ({ count, sum }, val) => ({
        count: count + 1,
        sum: sum + val,
      }),
    );
    return sum / count;
  }

  sum() {
    return this.fold(
      undefined,
      foldOp((a, b) => a + b),
    );
  }

  max() {
    return this.fold(undefined, foldOp(Math.max));
  }

  min() {
    return this.fold(undefined, foldOp(Math.min));
  }

  range() {
    return this.fold<{ min: number; max: number } | undefined>(
      undefined,
      (acc, val) =>
        acc === undefined
          ? { min: val, max: val }
          : { min: Math.min(acc.min, val), max: Math.max(acc.max, val) },
    );
  }

  diff() {
    return this.window(2)
      .fixedSize()
      .map(([first, second]) => first - second);
  }
}
