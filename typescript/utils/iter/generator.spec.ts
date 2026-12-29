import { afterEach, describe, expect, it, vi } from "vitest";
import { generator } from "./generator.utils.js";

const MAX_ITERS = Math.pow(2, 16); // Should be good enough

const expectToYieldForever = (gen: Generator, maxIters: number = MAX_ITERS) => {
  let iters = 0;
  for (const _ of gen) {
    if (++iters >= maxIters) break;
  }

  expect(iters).toBe(maxIters);
};

describe("generator.spec", () => {
  describe("iota", () => {
    it.for([1, 2, 10, 100, 100_000])("should generate range 0..%i", (N) => {
      let max = 0;
      for (const x of generator.iota(N)) {
        max = Math.max(max, x + 1);
      }
      expect(max).toBe(N);
    });

    it("should loop forever if not bound", () => {
      expectToYieldForever(generator.iota());
    });

    it.for([-1, 0, -1000, NaN, Number.MIN_SAFE_INTEGER])(
      "should not generate anything with %d values",
      (N) => {
        const iter = generator.iota(N).next();
        expect(iter.done).toBe(true);
      },
    );
  });

  describe("random", () => {
    afterEach(() => {
      vi.resetAllMocks();
    });

    it("should loop forever if not bound", () => {
      expectToYieldForever(generator.random(), MAX_ITERS);
    });

    it("should use Math.random by default", () => {
      const EXPECTED = 42;
      vi.spyOn(Math, "random").mockReturnValue(EXPECTED);
      let iters = 0;
      for (const val of generator.random()) {
        expect(val).toBe(EXPECTED);
        if (++iters >= 100) break;
      }
    });

    it("should allow use of own distribution", () => {
      const EXPECTED = 42;
      let iters = 0;
      for (const val of generator.random(() => EXPECTED)) {
        expect(val).toBe(EXPECTED);
        if (++iters >= 100) break;
      }
    });
  });
});
