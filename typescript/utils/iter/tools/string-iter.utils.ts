import { capitalize, uncapitalize } from "../../string.utils.js";
import { BaseIterTools } from "./base-iter.utils.js";

export class StringIterTools<T extends string> extends BaseIterTools<T> {
  capitalize() {
    return this.map(capitalize);
  }

  uncapitalize() {
    return this.map(uncapitalize);
  }

  trim(what: "start" | "end" | "both" = "both") {
    const trimmer = (
      {
        start: (str) => str.trimStart(),
        end: (str) => str.trimEnd(),
        both: (str) => str.trim(),
      } satisfies Record<typeof what, (str: string) => string>
    )[what];

    return this.map(trimmer);
  }
}
