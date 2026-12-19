export type StringWithHints<HINTS> = HINTS | (string & {});
export type Prefix<
  UNION extends string,
  PREFIX extends string,
> = `${PREFIX}${UNION}`;

export type IgnoreEmptyStr<S extends string> = S extends "" ? never : S;

export type SplitString<
  S extends string,
  SEP extends string,
> = S extends `${infer FRONT}${SEP}${infer REST}`
  ? IgnoreEmptyStr<FRONT> | SplitString<REST, SEP>
  : IgnoreEmptyStr<S>;

export type JoinStrings<
  S extends string[],
  SEP extends string = ",",
  ACC extends string = "",
> = S extends [string, ...infer REST extends string[]]
  ? JoinStrings<REST, SEP, `${ACC}${SEP}${S[0]}`>
  : `${ACC}${SEP}${S[0]}` extends `,${infer JOINED extends string},undefined`
    ? JOINED
    : never;

export type Quote<
  STR extends string,
  MARK extends string = '"',
> = `${MARK}${STR}${MARK}`;

export const quote = <const STR extends string, const MARK extends "'" | '"'>(
  str: STR,
  mark: MARK = '"' as MARK,
) => `${mark}${str}${mark}` as Quote<STR, MARK>;

const mapFirstChar = <const S extends string, const MAPPED extends string>(
  str: S,
  map: (char: S[0]) => MAPPED,
) => (str.length ? `${map(str[0]!)}${str.length > 1 ? str.slice(1) : ""}` : "");

export const capitalize = <const T extends string>(str: T) =>
  mapFirstChar(str, (s) => s.toLocaleUpperCase()) as Capitalize<T>;
export const uncapitalize = <const T extends string>(str: T) =>
  mapFirstChar(str, (s) => s.toLocaleLowerCase()) as Uncapitalize<T>;

export type SnakeToCamelCase<S extends string> =
  S extends `${infer F}_${infer R}`
    ? `${F}${Capitalize<SnakeToCamelCase<R>>}`
    : S;
export const snakeToCamelCase = <const S extends string>(snake: S) =>
  snake
    .toLowerCase()
    .replace(/([-_][a-z])/g, (rest) =>
      (rest[1] ?? "").toUpperCase(),
    ) as SnakeToCamelCase<S>;

type CamelToSnakeCase<S extends string> = S extends `${infer T}${infer U}`
  ? T extends "_"
    ? `_${CamelToSnakeCase<U>}`
    : `${T extends Capitalize<T> ? "_" : ""}${Lowercase<T>}${CamelToSnakeCase<U>}`
  : S;
const camelToSnakeCase = <const S extends string>(camel: S) =>
  camel.replace(
    /[A-Z]/g,
    (letter) => `_${letter.toLowerCase()}`,
  ) as CamelToSnakeCase<S>;

export type PascalToSnakeCase<S extends string> = CamelToSnakeCase<
  Uncapitalize<S>
>;
export const pascalToSnakeCase = <const S extends string>(pascal: S) =>
  camelToSnakeCase(uncapitalize(pascal));

export type SnakeToPascalCase<S extends string> = Capitalize<
  SnakeToCamelCase<S>
>;
export const snakeToPascalCase = <const S extends string>(snake: S) =>
  capitalize(snakeToCamelCase(snake)) as SnakeToPascalCase<S>;
