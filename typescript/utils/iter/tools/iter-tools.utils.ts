import type { Constructible } from "../../class.utils.js";
import type { UnionToTuple } from "../../union.utils.js";
import { BaseIterTools } from "./base-iter.utils.js";
import { NumericIterTools } from "./numeric-iter.utils.js";
import { StringIterTools } from "./string-iter.utils.js";

class IterTools<T> extends BaseIterTools<T> {
  constructor(iterable: Iterable<T>) {
    super(iterable);
  }

  private requireType<REQ>() {
    type In = T extends REQ ? T : never;

    const binder = <const C extends Constructible<BaseIterTools<In>>>(
      klass: C,
    ) => {
      const API = new klass(this.iter as Iterable<In>);
      return API as UnionToTuple<Extract<T, REQ>> extends UnionToTuple<T>
        ? InstanceType<C>
        : never;
    };

    return { forAPI: binder };
  }

  readonly number = this.requireType<number>().forAPI(NumericIterTools);
  readonly string = this.requireType<string>().forAPI(StringIterTools);
}

export function iterTools<T>(iterable: Iterable<T>) {
  return new IterTools(iterable);
}
