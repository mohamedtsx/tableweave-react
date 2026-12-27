import { NumberField } from "@heroui/react";
import { useContext, useLayoutEffect, useMemo, useRef } from "react";
import { I18nProvider, NumberFieldStateContext } from "react-aria-components";
import type { FilterValue } from "@/table/filters/types.js";
import { useMessages } from "@/locales/use-messages.js";
import { latinDigits } from "./digits.js";

type NumericProps = {
  label: string;
  value?: FilterValue;
  onChange: (next: number | null) => void;
  autoFocus?: boolean;
};

// Seventeen significant digits round-trip a JS number, including small fractions.
const formatOptions = { maximumSignificantDigits: 17 };

export function Numeric({ label, ...props }: NumericProps) {
  const { inputLocale, messages: { filters: copy } } = useMessages();
  return <I18nProvider locale={inputLocale}>
    <NumberField aria-label={label} variant="secondary" formatOptions={formatOptions}
      defaultValue={typeof props.value === "number" ? props.value : undefined}>
      <NumberField.Group>
        <NumberField.DecrementButton aria-label={copy.decrement} />
        <NumericInput {...props} locale={inputLocale} />
        <NumberField.IncrementButton aria-label={copy.increment} />
      </NumberField.Group>
    </NumberField>
  </I18nProvider>;
}

function NumericInput({ value, onChange, autoFocus, locale }: Omit<NumericProps, "label"> & { locale: string }) {
  const state = useContext(NumberFieldStateContext)!;
  const ref = useRef<HTMLInputElement>(null);
  const normalize = useMemo(() => {
    const decimal = new Intl.NumberFormat(locale).formatToParts(1.1).find((part) => part.type === "decimal")!.value;
    return (text: string) => latinDigits(text).replaceAll("٫", decimal);
  }, [locale]);

  // NumberField's parsed draft tracks typing and stepping, even before a blur or Enter commit.
  const draft = Number.isFinite(state.numberValue) ? state.numberValue : null;
  useLayoutEffect(() => {
    if (draft !== (value ?? null)) onChange(draft);
  }, [draft, value, onChange]);

  useLayoutEffect(() => {
    const input = ref.current!;
    // React Aria validates native beforeinput and commits whole-field pastes separately.
    function insert(event: InputEvent | ClipboardEvent) {
      if (!event.cancelable || event.defaultPrevented || ("isComposing" in event && event.isComposing)) return;
      const text = "clipboardData" in event ? event.clipboardData?.getData("text/plain") : event.data;
      if (!text) return;
      const normalized = normalize(text);
      if (normalized === text) return;
      event.preventDefault();
      if (event.type === "paste") event.stopPropagation();
      const start = input.selectionStart!, end = input.selectionEnd!;
      if (!state.validate(input.value.slice(0, start) + normalized + input.value.slice(end))) return;
      input.setRangeText(normalized, start, end, "end");
      state.setInputValue(input.value);
    }
    const controller = new AbortController();
    input.addEventListener("beforeinput", insert, { capture: true, signal: controller.signal });
    input.addEventListener("paste", insert, { signal: controller.signal });
    return () => controller.abort();
  }, [normalize, state]);

  // Some keyboards send non-cancelable edits. Leave IME text intact until composition ends.
  function normalizeInput(input: HTMLInputElement, composing = false) {
    const normalized = normalize(input.value);
    if (normalized === input.value) return;
    if (composing) return state.setInputValue(input.value);
    if (!state.validate(normalized)) return;
    const caret = input.selectionStart;
    input.value = normalized;
    input.setSelectionRange(caret, caret);
    state.setInputValue(normalized);
  }

  return <NumberField.Input ref={ref} autoFocus={autoFocus} className="tw-number-input"
    onInput={(event) => normalizeInput(event.currentTarget, event.nativeEvent.isComposing)}
    onCompositionEndCapture={(event) => normalizeInput(event.currentTarget)} />;
}
