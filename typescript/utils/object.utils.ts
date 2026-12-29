import type { Not } from "./bool.utils.js";
import type { IsUnion } from "./union.utils.js";

export type Prettify<T extends object> = { [k in keyof T]: T[k] } & {};
export type Flip<T extends Record<PropertyKey, PropertyKey>> = {
  [k in keyof T as T[k]]: k;
};

export type RequireProperties<
  OBJ extends object,
  KEYS extends keyof OBJ,
> = Required<Pick<OBJ, KEYS>> & Omit<OBJ, KEYS>;

export type PartialProperties<
  OBJ extends object,
  KEYS extends keyof OBJ,
> = Partial<Pick<OBJ, KEYS>> & Omit<OBJ, KEYS>;

export type ReadonlyProperties<
  OBJ extends object,
  KEYS extends keyof OBJ,
> = Readonly<Pick<OBJ, KEYS>> & Omit<OBJ, KEYS>;

export type IsInjection<T extends Record<PropertyKey, PropertyKey>> = Not<
  { [k in keyof Flip<T>]: IsUnion<Flip<T>[k]> }[keyof Flip<T>]
>;

export type Bijectable<T extends Record<PropertyKey, PropertyKey>> =
  IsInjection<T> extends true ? T : never;

export const toBijection = <MAP extends Record<PropertyKey, PropertyKey>>(
  base: Bijectable<MAP>,
) =>
  ({
    ...base,
    ...Object.fromEntries(Object.entries(base).map(([x, y]) => [y, x])),
  }) as unknown as Prettify<MAP & Flip<MAP>>;

declare const tmp: unknown;
const _____typeof = typeof tmp;
export type TypeofTypes = typeof _____typeof;
