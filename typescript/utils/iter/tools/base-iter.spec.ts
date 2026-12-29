import { describe, expect, it } from "vitest";
import { iterTools } from "./iter-tools.utils.js";

describe("base-iter.utils", () => {
  it("test", () => {
    expect(1).toBe(1);
  });

  describe("window", () => {
    const data = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const tools = iterTools(data);
    it("should generate sliding windows", () => {
      expect(tools.window(4).sliding().collect.toArray()).toEqual([
        [1],
        [1, 2],
        [1, 2, 3],
        [1, 2, 3, 4],
        [2, 3, 4, 5],
        [3, 4, 5, 6],
        [4, 5, 6, 7],
        [5, 6, 7, 8],
        [6, 7, 8, 9],
        [7, 8, 9, 10],
        [8, 9, 10],
        [9, 10],
        [10],
      ]);

      expect(() => tools.window(0).sliding()).toThrow(TypeError);
      expect(tools.window(1).sliding().collect.toArray()).toEqual(
        data.map((val) => [val]),
      );
    });

    it("should generate fixed size windows", () => {
      expect(tools.window(4).fixedSize().collect.toArray()).toEqual([
        [1, 2, 3, 4],
        [2, 3, 4, 5],
        [3, 4, 5, 6],
        [4, 5, 6, 7],
        [5, 6, 7, 8],
        [6, 7, 8, 9],
        [7, 8, 9, 10],
      ]);

      expect(() => tools.window(0).fixedSize()).toThrow(TypeError);
      expect(tools.window(1).fixedSize().collect.toArray()).toEqual(
        data.map((val) => [val]),
      );

      expect(tools.window(2).fixedSize().collect.toMap()).toEqual(
        new Map([...Array(9).keys()].map((i) => [i + 1, i + 2])),
      );
    });
  });
});
