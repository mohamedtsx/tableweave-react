import type { ReactNode } from "react";
import type { PaginationState, SortingState } from "@tanstack/react-table";
import type { RelativeDateOption } from "./dates.js";

export type FilterValue = string | number | boolean | null | readonly FilterValue[] | { readonly [key: string]: FilterValue };
export type FilterKind = "text" | "number" | "choice" | "collection" | "boolean" | "date" | "date-time" | "entity" | "custom";
export type EditorKind = "text" | "number" | "number-range" | "single-choice" | "multiple-choice" | "boolean" | "date" | "date-range" | "relative-date" | "entity" | "custom" | "none";
export type Choice<Id extends string | null = string> = { id: Id; label: string };
export type ChoiceSource<Id extends string | null = string> = {
  items?: readonly Choice<Id>[];
  load?: (input: { search: string; cursor?: string; signal: AbortSignal }) => Promise<{ items: readonly Choice<Id>[]; nextCursor?: string }>;
};
type OperandTest = (rowValue: unknown, operand: FilterValue | undefined) => boolean;
export type CustomOperator = { id: string; label: string; inverse?: string; test: OperandTest } & (
  | { editor: "none" }
  | { editor: "custom"; normalize: (value: FilterValue) => FilterValue | undefined; render: (props: { value: FilterValue | undefined; onChange: (value: FilterValue | undefined) => void }) => ReactNode }
);
export type FilterDefinition = FilterKind | {
  kind: FilterKind;
  operators?: readonly string[];
  customOperators?: readonly CustomOperator[];
  choices?: ChoiceSource;
};

export type FilterRule = { id: string; fieldId: string; operator: string; value?: FilterValue };
export type BuilderQuery = { join: "all" | "any"; rules: readonly FilterRule[] };
export type TabOption<T> = Choice & { count?: number; values?: readonly string[]; test?: (value: unknown, row: T) => boolean };
type PresetBase = { id: string; label: string };
export type TableweavePreset<T> = PresetBase & (
  | { kind: "search"; fields: readonly string[]; debounce?: number; matches?: (value: unknown, term: string, row: T) => boolean }
  | { kind: "tabs"; field: string; options: readonly TabOption<T>[]; defaultValue?: string }
  | { kind: "select"; field: string; choices: ChoiceSource<string | null>; defaultValue?: string }
  | { kind: "multi-select"; field: string; choices: ChoiceSource }
  | { kind: "date" | "date-range"; field: string; min?: string; max?: string; shortcuts?: readonly { id: string; label: string; value: string | readonly [string, string] }[] }
);
export type TableweaveQuery = {
  builder: BuilderQuery;
  presets: Readonly<Record<string, FilterValue>>;
  sorting: SortingState;
  pagination: PaginationState;
};

export type FilterDates = { timeZone?: string; now?: () => Date; relative?: readonly RelativeDateOption[] };
