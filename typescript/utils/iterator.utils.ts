import type { NonEmptyArrayOf } from "./bool.utils.js";

function* iota(max?: number) {
  let i = 0;
  while (max === undefined || i < max) {
    yield i++;
  }
}

export const iter = {
  iota,
};

export class IterTools<T> {
  static for<T>(iterable: Iterable<T>) {
    return new IterTools(iterable);
  }

  private constructor(private readonly iter: Iterable<T>) {}

  private forward<O>(lazyForwarder: (iter: Iterable<T>) => Generator<O>) {
    return new IterTools(lazyForwarder(this.iter));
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
    return this.forward(function* (iter) {
      for (const _ of iota(times)) {
        yield* iter;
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
    return IterTools.for(iota()).zip(this.iter);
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

  filter<P extends T>(predicate: (val: T) => val is P): IterTools<P>;
  filter(predicate: (val: T) => boolean): IterTools<T>;
  filter(predicate: (val: T) => boolean) {
    return this.forward(function* (iter) {
      for (const val of iter) {
        if (predicate(val)) yield val;
      }
    });
  }

  take(count: number) {
    return this.forward(function* (iter) {
      let taken = 0;
      for (const val of iter) {
        if (taken++ > count) break;
        yield val;
      }
    });
  }

  iterable() {
    return this.iter;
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
