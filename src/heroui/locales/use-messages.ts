import { useLocale } from "react-aria-components";
import { useMemo } from "react";
import { relativeDates } from "../../table/filters/dates.js";
import type { RelativeDateOption } from "../../table/filters/dates.js";
import type { Operator } from "../../table/filters/operators.js";
import type { FilterKind } from "../../table/filters/types.js";
import { ar } from "./ar.js";
import { en } from "./en.js";
import type { Messages } from "./messages.js";

export function useMessages() {
  const { locale } = useLocale();
  return useMemo(() => {
    const tag = new Intl.Locale(locale);
    const arabic = tag.language === "ar";
    return {
      messages: arabic ? ar : en,
      inputLocale: new Intl.Locale(arabic || tag.language === "en" ? tag : "en", { calendar: "gregory", numberingSystem: "latn" }).toString(),
    };
  }, [locale]);
}

export function operatorLabel(messages: Messages, kind: FilterKind, operator: Operator) {
  if (operator.custom) return operator.label;
  const id = kind === "collection" && operator.id === "any-of" ? "contains-any"
    : kind === "collection" && operator.id === "none-of" ? "contains-none" : operator.id;
  return messages.operators[id as keyof Messages["operators"]] ?? operator.label;
}

export function relativeLabel(messages: Messages, option: RelativeDateOption) {
  return relativeDates.includes(option) ? messages.relativeDates[option.id as keyof Messages["relativeDates"]] : option.label;
}
