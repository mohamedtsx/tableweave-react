import type { Messages } from "./messages.js";

export const en: Messages = {
  common: { actions: "Actions", apply: "Apply", done: "Done", close: (title) => `Close ${title}`, clearSearch: "Clear search", noMatches: "No matching fields", noFields: "No available fields", remove: "Remove", retry: "Retry" },
  pagination: {
    label: "Table pages", previous: "Previous page", next: "Next page", page: (n) => `Page ${n}`,
    loading: (n) => `Loading page ${n}. Showing previous results.`,
    range: (first, last, total) => `${first === 0 ? "0" : `${first}–${last}`} of ${total}`, empty: "0 results",
  },
  settings: {
    label: "Settings", columns: "Shown columns", limit: "Load limit", layout: "Layout",
    auto: "Auto", table: "Table", gallery: "Gallery", pending: "Loading…",
    singleLine: "Keep cell text on one line", verticalLines: "Show vertical lines",
    back: "Back to Settings", required: (field) => `${field} · Required`,
  },
  sorting: {
    label: "Sort", applied: (n) => `Sort, ${n} applied`, rules: "Sort rules", by: "Sort by", about: "About sorting",
    multiHint: "Sorts apply in the listed order. Remove and re-add a field to change its priority.", singleHint: "Only one field is sorted at a time.", fieldHint: "Choose a field, then its sort direction.",
    back: "Back to sort", backRules: "Back to sort rules", search: "Search sortable fields", fields: "Sortable fields", direction: "Direction", ascending: "Ascending", descending: "Descending", order: "Applied sort order",
    directionFor: (field, direction) => `${field}: ${direction}`, remove: (field) => `Remove sort for ${field}`, priority: (rank, direction) => `Sort priority ${rank}, ${direction.toLowerCase()}`,
    add: "+ Add sort", changeField: "Change field", pending: "Sorting…",
  },
  filters: {
    label: "Filters", applied: (n) => `Filters, ${n} applied`, builder: "Filter builder", match: "Match rules", all: "Match all", any: "Match any",
    showResults: (n) => `Show ${n} ${n === 1 ? "result" : "results"}`, loadingResults: "Loading results…", resultsUnavailable: "Results unavailable",
    rule: (n, field) => `Rule ${n}: ${field}`, ruleOptions: (n) => `Rule ${n} options`, options: "Rule options", duplicate: "Duplicate", negate: "Negate", add: "+ Filter", clear: "Clear",
    fieldLabel: (s) => `Field: ${s}`, operatorLabel: (s) => `Operator: ${s}`, valueLabel: (s) => `Value: ${s}`, title: (field, operator) => `${field} ${operator}`,
    by: "Filter by", operators: "Filter operators", value: "Filter value", backFields: "Back to fields", backOperators: "Back to operators", search: "Search fields", fields: "Filter fields",
    enterText: "Enter text", number: "Filter number", min: "Minimum", max: "Maximum", decrement: "Decrease value", increment: "Increase value", choose: "Choose value", placeholder: "Choose a value", chooseMany: "Choose values",
    boolean: "Boolean value", true: "True", false: "False", relative: "Relative dates", presets: "Preset filters", clearPreset: (s) => `Clear ${s}`,
    loadingOptions: "Loading options…", optionsFailed: "Options could not be loaded", searchOptions: "Search options", optionsList: "Options", noOptions: "No matching options", loadMore: "Load more", clearChoiceSelection: "Clear selection", unavailable: (s) => `${s} · Not in these results`,
  },
  date: { range: "Date range", value: "Date value", openRange: "Open date range calendar", open: "Open date calendar", chooseRange: "Choose date range", choose: "Choose date", previous: "Previous month", next: "Next month" },
  selection: { all: "Select all rows", page: "Select all rows on this page", row: (s) => `Select ${s}`, bulk: "Bulk selection", clear: "Clear selection", selected: (count) => `${count} selected` },
  details: { label: "Details", close: "Close details", forRow: (s) => `Details for ${s}` },
  recovery: {
    loading: "Loading records…", error: "Records could not be loaded.", empty: "No records available for this view.",
    "no-results": "No matching records.", refreshing: "Updating records. Showing previous results.",
    "refresh-error": "Records could not be updated. Showing previous results.",
    refreshCurrent: "Refreshing the displayed results.", refreshFailed: "Records could not be refreshed. Showing the last available results.",
    updating: "Refreshing results", ready: "Records ready.",
  },
  operators: {
    contains: "contains", "not-contains": "does not contain", is: "is", "is-not": "is not", starts: "starts with", "not-starts": "does not start with", ends: "ends with", "not-ends": "does not end with",
    eq: "equals", neq: "does not equal", gt: "greater than", lte: "less than or equal", gte: "greater than or equal", lt: "less than", between: "between", "not-between": "not between",
    "any-of": "is any of", "none-of": "is none of", "contains-any": "contains any of", "contains-none": "contains none of", "all-of": "contains all of", "not-all": "does not contain all of",
    on: "on", "not-on": "not on", before: "before", "on-or-before": "on or before", after: "after", "on-or-after": "on or after", relative: "is relative to today",
    true: "is true", false: "is false", empty: "is empty", "not-empty": "is not empty",
  },
  relativeDates: { today: "Today", yesterday: "Yesterday", tomorrow: "Tomorrow", "this-week": "This week", "last-week": "Last week", "this-month": "This month", "last-month": "Last month", "this-year": "This year", "last-7-days": "Last 7 days" },
};
