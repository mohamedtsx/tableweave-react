import { bounds, calendarDay, dayValue, today } from "./dates.js";
import type { DateContext } from "./dates.js";
import type { CustomOperator, EditorKind, FilterKind, FilterValue } from "./types.js";

type Test = (value: unknown) => boolean;
export type Operator = { id: string; label: string; editor: EditorKind; inverse?: string; compile: (operand: FilterValue | undefined, context: DateContext) => Test; custom?: CustomOperator };
const text = (value: unknown): value is string => typeof value === "string" && value.length > 0;
const finite = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value);
export const ids = (value: unknown): value is readonly string[] => Array.isArray(value) && value.length > 0 && value.every(text);
const bool = (value: unknown): value is boolean => typeof value === "boolean";
const unary = (id: string, label: string, inverse: string, test: Test): Operator => ({ id, label, inverse, editor: "none", compile: () => test });

function pair<T>(names: readonly [string, string, string, string], editor: EditorKind, valid: (value: unknown) => value is T,
  prepare: (operand: FilterValue | undefined, context: DateContext) => (value: T) => boolean): Operator[] {
  const [id, label, inverse, inverseLabel] = names;
  return ([{ id, label, inverse, negate: false }, { id: inverse, label: inverseLabel, inverse: id, negate: true }]).map(({ negate, ...item }) => ({ ...item, editor,
    compile: (operand, context) => { const match = prepare(operand, context); return (value) => valid(value) && match(value) !== negate; },
  }));
}

const textPair = (names: Parameters<typeof pair>[0], match: (left: string, right: string) => boolean) =>
  pair(names, "text", text, (operand) => {
    const right = (operand as string).toLowerCase();
    return (value) => match(value.toLowerCase(), right);
  });

const numberPair = (names: Parameters<typeof pair>[0], match: (left: number, right: number) => boolean) =>
  pair(names, "number", finite, (operand) => (value) => match(value, operand as number));

const textOps = [
  ...textPair(["contains", "contains", "not-contains", "does not contain"], (a, b) => a.includes(b)),
  ...textPair(["is", "is", "is-not", "is not"], (a, b) => a === b),
  ...textPair(["starts", "starts with", "not-starts", "does not start with"], (a, b) => a.startsWith(b)),
  ...textPair(["ends", "ends with", "not-ends", "does not end with"], (a, b) => a.endsWith(b)),
];
const numberOps = [
  ...numberPair(["eq", "equals", "neq", "does not equal"], (a, b) => a === b),
  ...numberPair(["gt", "greater than", "lte", "less than or equal"], (a, b) => a > b),
  ...numberPair(["gte", "greater than or equal", "lt", "less than"], (a, b) => a >= b),
  ...pair(["between", "between", "not-between", "not between"], "number-range", finite, (operand) => {
    const [low, high] = operand as readonly number[];
    return (value) => value >= low && value <= high;
  }),
];

const scalarOps = (editor: "single-choice" | "entity") => [
  ...pair(["is", "is", "is-not", "is not"], editor, text, (operand) => (value) => value === operand),
  ...pair(["any-of", "is any of", "none-of", "is none of"], "multiple-choice", text, (operand) => {
    const choices = new Set(operand as readonly string[]);
    return (value) => choices.has(value);
  }),
];
const collectionOps = [
  ...pair(["any-of", "contains any of", "none-of", "contains none of"], "multiple-choice", ids, (operand) => {
    const choices = new Set(operand as readonly string[]);
    return (value) => value.some((id) => choices.has(id));
  }),
  ...pair(["all-of", "contains all of", "not-all", "does not contain all of"], "multiple-choice", ids, (operand) => {
    const choices = operand as readonly string[];
    return (value) => choices.every((id) => value.includes(id));
  }),
];

function dateOps(kind: "date" | "date-time"): Operator[] {
  const dateTest = (id: string, label: string, inverse: string | undefined, editor: EditorKind,
    match: (value: number, low: number, high: number) => boolean): Operator => ({ id, label, inverse, editor,
    compile: (operand, context) => {
      const day = editor === "relative-date" ? context.day ?? today(context.now(), context.timeZone) : undefined;
      const window = day ? context.relative.find((entry) => entry.id === operand)!.range(day)
        : Array.isArray(operand) ? [calendarDay(operand[0])!, calendarDay(operand[1])!] as const
        : [calendarDay(operand)!, calendarDay(operand)!] as const;
      const [low, high] = bounds(window, kind, context.timeZone);
      return (value) => { const date = dayValue(value, kind); return Number.isFinite(date) && match(date, low, high); };
    },
  });
  const within = (date: number, low: number, high: number) => date >= low && date < high;
  return [
    dateTest("on", "on", "not-on", "date", within),
    dateTest("not-on", "not on", "on", "date", (value, low, high) => !within(value, low, high)),
    dateTest("before", "before", "on-or-after", "date", (value, low) => value < low),
    dateTest("on-or-before", "on or before", "after", "date", (value, _low, high) => value < high),
    dateTest("after", "after", "on-or-before", "date", (value, _low, high) => value >= high),
    dateTest("on-or-after", "on or after", "before", "date", (value, low) => value >= low),
    dateTest("between", "between", "not-between", "date-range", within),
    dateTest("not-between", "not between", "between", "date-range", (value, low, high) => !within(value, low, high)),
    dateTest("relative", "is relative to today", undefined, "relative-date", within),
  ];
}

const booleanOps: Operator[] = [
  unary("true", "is true", "false", (value) => value === true),
  unary("false", "is false", "true", (value) => value === false),
  { id: "is", label: "is", editor: "boolean", compile: (operand) => (value) => value === operand },
];

export function fieldOperators(kind: FilterKind, custom: readonly CustomOperator[] = []) {
  const [operators, present]: [readonly Operator[], Test] = kind === "text" ? [textOps, text]
    : kind === "number" ? [numberOps, finite] : kind === "choice" || kind === "entity" ? [scalarOps(kind === "entity" ? "entity" : "single-choice"), text]
    : kind === "collection" ? [collectionOps, ids] : kind === "boolean" ? [booleanOps, bool]
    : kind === "date" || kind === "date-time" ? [dateOps(kind), (value) => Number.isFinite(dayValue(value, kind))] : [[], (value) => value != null];
  const empty = (value: unknown) => value == null || ((kind === "text" || kind === "choice" || kind === "entity") && value === "") || (kind === "collection" && Array.isArray(value) && !value.length);
  return [...operators, ...custom.map((operator): Operator => ({ ...operator, custom: operator,
    compile: (operand) => (value) => present(value) && operator.test(value, operand),
  })), unary("empty", "is empty", "not-empty", empty), unary("not-empty", "is not empty", "empty", present)];
}

export function dateOperand(value: unknown, range: boolean, min?: string, max?: string) {
  const inside = (day: unknown): day is string => Boolean(calendarDay(day)) && (!min || (day as string) >= min) && (!max || (day as string) <= max);
  if (!range) return inside(value) ? value : undefined;
  return Array.isArray(value) && value.length === 2 && inside(value[0]) && inside(value[1]) && value[0] <= value[1]
    ? [value[0], value[1]] as const : undefined;
}

export function normalizeOperand(operator: Operator, value: FilterValue | undefined, dates: DateContext): FilterValue | undefined {
  switch (operator.editor) {
    case "none": return undefined;
    case "text": return text(value) ? value : undefined;
    case "number": return finite(value) ? value : undefined;
    case "number-range": return Array.isArray(value) && value.length === 2 && finite(value[0]) && finite(value[1]) && value[0] <= value[1] ? [value[0], value[1]] : undefined;
    case "single-choice": case "entity": return text(value) ? value : undefined;
    case "multiple-choice": return ids(value) ? [...new Set(value)].sort() : undefined;
    case "boolean": return bool(value) ? value : undefined;
    case "date": case "date-range": return dateOperand(value, operator.editor === "date-range");
    case "relative-date": return text(value) && dates.relative.some(({ id }) => id === value) ? value : undefined;
    case "custom": return value === undefined || operator.custom?.editor !== "custom" ? undefined : operator.custom.normalize(value);
  }
}
