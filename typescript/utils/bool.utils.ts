export type Not<B extends boolean> = B extends true ? false : true;
export type NonEmptyArrayOf<T> = [T, ...T[]];
export type Is<T, SMT> = T extends SMT ? true : false;
export type If<T extends boolean, YES, NO> = T extends true ? YES : NO;
export type Or<B1 extends boolean, B2 extends boolean> = B1 extends true
  ? true
  : B2;
export type And<B1 extends boolean, B2 extends boolean> = B1 extends false
  ? false
  : B2;
export type Conditional<T, CHECK, YES, NO> = If<Is<T, CHECK>, YES, NO>;
