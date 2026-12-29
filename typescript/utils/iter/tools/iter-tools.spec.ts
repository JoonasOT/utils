import { describe, expect, it } from "vitest";
import { iterTools } from "./iter-tools.utils.js";
import { capitalize, uncapitalize } from "../../string.utils.js";

describe("iter-tools.utils", () => {
  describe("additional APIs", () => {
    describe("number", () => {
      it("should work", () => {
        const input = [1, 2] as const;
        const tools = iterTools(input).number;
        expect(tools.min()).toBe(Math.min(...input));
        expect(tools.max()).toBe(Math.max(...input));
      });
    });

    describe("string", () => {
      it("should do smt", () => {
        const input = ["aaa", "foo"] as const;
        const tools = iterTools(input).string;
        expect(tools.capitalize().collect.toArray()).toEqual(
          input.map(capitalize),
        );
        expect(tools.uncapitalize().collect.toArray()).toEqual(
          input.map(uncapitalize),
        );
      });
    });
  });
});
