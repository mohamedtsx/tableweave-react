import type { ReactNode } from "react";

type Text<K extends string> = Record<K, string>;
type Phrase = (label: string) => string;
type Count = (count: number) => string;

export interface Messages {
  common: Text<"apply" | "done" | "clearSearch" | "noMatches" | "noFields" | "remove" | "retry"> & { close: Phrase };
  pagination: Text<"label" | "previous" | "next" | "empty"> & { page: Count; range: (first: number, last: number, total: number) => string };
  settings: Text<"label" | "columns" | "limit" | "layout" | "table" | "gallery" | "singleLine" | "verticalLines" | "back" | "pending"> & { required: Phrase };
  sorting: Text<"label" | "rules" | "by" | "multiHint" | "singleHint" | "fieldHint" | "about" | "back" | "backRules" | "search" | "fields" | "direction" | "ascending" | "descending" | "order" | "add" | "changeField" | "pending"> & {
    applied: Count; directionFor: (field: string, direction: string) => string; remove: Phrase; priority: (rank: number, direction: string) => string;
  };
  filters: Text<"label" | "builder" | "match" | "all" | "any" | "options" | "duplicate" | "negate" | "add" | "clear" | "by" | "operators" | "value" | "backFields" | "backOperators" | "search" | "fields" | "enterText" | "number" | "min" | "max" | "decrement" | "increment" | "choose" | "placeholder" | "chooseMany" | "boolean" | "true" | "false" | "relative" | "presets" | "loadingOptions" | "optionsFailed" | "searchOptions" | "noOptions" | "loadMore"> & {
    optionsList: string; clearChoiceSelection: string;
    showResults: Count; loadingResults: string; resultsUnavailable: string;
    applied: Count; rule: (index: number, field: string) => string; ruleOptions: Count;
    fieldLabel: Phrase; operatorLabel: Phrase; valueLabel: Phrase; clearPreset: Phrase; unavailable: Phrase;
    title: (field: string, operator: string) => string;
  };
  date: Text<"range" | "value" | "openRange" | "open" | "chooseRange" | "choose" | "previous" | "next">;
  selection: Text<"all" | "page" | "bulk" | "clear"> & { row: Phrase; selected: (count: number, badge: ReactNode) => ReactNode };
  details: Text<"actions" | "label" | "close"> & { forRow: Phrase };
  recovery: Text<"loading" | "error" | "empty" | "no-results" | "refreshing" | "refresh-error" | "refreshCurrent" | "refreshFailed" | "updating" | "ready">;
  operators: Text<"contains" | "not-contains" | "is" | "is-not" | "starts" | "not-starts" | "ends" | "not-ends" | "eq" | "neq" | "gt" | "lte" | "gte" | "lt" | "between" | "not-between" | "any-of" | "none-of" | "contains-any" | "contains-none" | "all-of" | "not-all" | "on" | "not-on" | "before" | "on-or-before" | "after" | "on-or-after" | "relative" | "true" | "false" | "empty" | "not-empty">;
  relativeDates: Text<"today" | "yesterday" | "tomorrow" | "this-week" | "last-week" | "this-month" | "last-month" | "this-year" | "last-7-days">;
}
