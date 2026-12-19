export type IntersectUnion<UNION> = (
  UNION extends any ? (_: UNION) => never : never
) extends (_: infer INFERRED) => never
  ? INFERRED
  : never;

export type IsUnion<T> = [T] extends [IntersectUnion<T>] ? false : true;

export type PopUnion<U> =
  IntersectUnion<U extends any ? (f: U) => void : never> extends (
    a: infer A,
  ) => void
    ? A
    : never;

export type UnionToTuple<T, A extends unknown[] = []> =
  IsUnion<T> extends true
    ? UnionToTuple<Exclude<T, PopUnion<T>>, [PopUnion<T>, ...A]>
    : [T, ...A];

type PopStringUnion<U> =
  IntersectUnion<U extends any ? (f: U) => void : never> extends (
    a: infer A extends string,
  ) => void
    ? A
    : never;

export type StringUnionToArray<T, A extends string[] = []> =
  IsUnion<T> extends true
    ? StringUnionToArray<
        Exclude<T, PopStringUnion<T>>,
        [PopStringUnion<T>, ...A]
      >
    : [T, ...A];
