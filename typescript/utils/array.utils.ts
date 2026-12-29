export type NonEmptyArrayOf<T> = [T, ...T[]];
type __FixedArrayHelper<
  T,
  S extends number,
  A extends readonly T[] = [],
> = A["length"] extends S ? A : __FixedArrayHelper<T, S, [T, ...A]>;
export type FixedArray<T, S extends number> = __FixedArrayHelper<T, S>;
