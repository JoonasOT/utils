import type { NonEmptyArrayOf } from "../../array.utils.js";
import { generator, Window } from "../generator.utils.js";

export class BaseIterTools<T> {
  constructor(protected readonly iter: Iterable<T>) {}

  private forward<O>(lazyForwarder: (iter: Iterable<T>) => Generator<O>) {
    return new BaseIterTools(lazyForwarder(this.iter));
  }

  prepend(iterable: Iterable<T>) {
    this.forward(function* (iter) {
      yield* iterable;
      yield* iter;
    });
  }

  concat(...iterables: NonEmptyArrayOf<Iterable<T>>) {
    return this.forward(function* (iter) {
      yield* iter;
      for (const iterable of iterables) {
        yield* iterable;
      }
    });
  }

  repeat(times?: number) {
    return this.forward(function* (iterable) {
      for (const _ of generator.iota(times)) {
        yield* iterable;
      }
    });
  }

  zip<const O>(otherIterable: Iterable<O>) {
    return this.forward(function* (iterable) {
      const self = iterable[Symbol.iterator]();
      const other = otherIterable[Symbol.iterator]();
      while (true) {
        const selfNext = self.next();
        const otherNext = other.next();
        if (selfNext.done || otherNext.done) break;
        yield [selfNext.value, otherNext.value] as const;
      }
    });
  }

  enumerate() {
    return new BaseIterTools(generator.iota()).zip(this.iter);
  }

  indecies() {
    return this.enumerate().map(([ind]) => ind);
  }

  map<const O>(mapFn: (val: T) => O) {
    return this.forward(function* (iter) {
      for (const val of iter) {
        yield mapFn(val);
      }
    });
  }

  into<C extends { new (val: T): InstanceType<C> }>(klass: C) {
    return this.map((val) => new klass(val));
  }

  flatMap<const O>(mapFn: (val: T) => Iterable<O>) {
    return this.forward(function* (iter) {
      for (const val of iter) {
        yield* mapFn(val);
      }
    });
  }

  readonly window = <const S extends number = number>(size: S) => {
    if (size < 1) {
      throw TypeError(`Invalid window size "${size}". Minimum is 1`);
    }

    return {
      sliding: () =>
        this.forward(function* (iterable) {
          const window = new Window<T>(size);
          for (const val of iterable) {
            window.push(val);
            yield window.sliding();
          }
          while (true) {
            window.pop();
            const view = window.sliding();
            if (view.length < 1) break;
            yield view;
          }
        }),

      fixedSize: () =>
        this.forward(function* (iterable) {
          const window = new Window<T, S>(size);
          for (const val of iterable) {
            window.push(val);
            const view = window.fixedSize();
            if (view !== undefined) yield view;
          }
        }),
    };
  };

  filter<P extends T>(predicate: (val: T) => val is P): BaseIterTools<P>;
  filter(predicate: (val: T) => boolean): BaseIterTools<T>;
  filter(predicate: (val: T) => boolean) {
    return this.forward(function* (iter) {
      for (const val of iter) {
        if (predicate(val)) yield val;
      }
    });
  }

  truthy() {
    return this.filter((val) => !!val);
  }

  readonly not = {
    undefined: () => this.filter((val) => val !== undefined),
    null: () => this.filter((val) => val !== null),
    truthy: () => this.filter((val) => !val),
    NaN: () => this.filter((val) => !Number.isNaN(val)),
  };

  take(count: number) {
    return this.forward(function* (iter) {
      let taken = 0;
      for (const val of iter) {
        if (taken++ > count) break;
        yield val;
      }
    });
  }

  skip(count: number) {
    return this.forward(function* (iterable) {
      let left = Math.floor(count);
      for (const val of iterable) {
        if (left-- > 0) continue;
        yield val;
      }
    });
  }

  iterable() {
    return this.iter;
  }
  [Symbol.iterator]() {
    return this.iterable()[Symbol.iterator]();
  }

  intoIterator() {
    return this.iter[Symbol.iterator]();
  }

  get collect() {
    const baseApi = {
      toArray: () => Array.from(this.iter),
      toSet: () => new Set(this.iter),
    };

    const mapApi = {
      toMap: () => new Map(this.iter as Iterable<[unknown, unknown]>),
    } as T extends readonly [unknown, unknown]
      ? { toMap: () => Map<T[0], T[1]> }
      : Record<never, never>;

    return {
      ...baseApi,
      ...mapApi,
    };
  }

  fold<O>(initial: O, fn: (acc: O, val: T) => O) {
    for (const val of this.iter) {
      initial = fn(initial, val);
    }
    return initial;
  }

  count(predicate?: (val: T) => boolean) {
    let count = 0;
    for (const val of this.iter) {
      if (!predicate || predicate(val)) count++;
    }
    return count;
  }

  some(predicate: (val: T) => boolean) {
    for (const val of this.iter) {
      if (predicate(val)) return true;
    }
    return false;
  }

  every(predicate: (val: T) => boolean) {
    return this.some((val) => !predicate(val));
  }

  first() {
    for (const val of this.iter) {
      return val;
    }
    return undefined;
  }

  last() {
    let prev: T | undefined = undefined;
    for (const val of this.iter) {
      prev = val;
    }
    return prev;
  }

  find(search: (val: T) => boolean) {
    for (const val of this.iter) {
      if (search(val)) return val;
    }

    return undefined;
  }
}
