import { useLayoutEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import type { TableweavePreferences } from "@/table/preferences.js";

type Layout = "table" | "gallery";
type Side = "desktop" | "mobile";

export interface LayoutChoice {
  value: Layout;
  selected: "auto" | Layout;
  pendingWidth: boolean;
  choose: (layout: "auto" | Layout) => void;
}

export function useLayoutChoice(frame: RefObject<HTMLElement | null>, breakpoint: number | undefined, preferences: {
  controlled: boolean;
  value: TableweavePreferences;
  change: (next: TableweavePreferences) => void;
}): LayoutChoice | undefined {
  const [measurement, setMeasurement] = useState<{ side: Side; width: number }>();
  const reclaimed = useRef(0);
  const { desktop, mobile } = preferences.value.layout ?? {};
  const switchesLayout = (desktop ?? "table") !== (mobile ?? "gallery");

  useLayoutEffect(() => {
    // Switching layouts can remove an ancestor's scrollbar. Measure only the gain
    // at the switch so an ordinary one-pixel resize still crosses the breakpoint.
    reclaimed.current = measurement?.side === "mobile" && frame.current
      ? Math.max(0, frame.current.offsetWidth - measurement.width) : 0;
  }, [frame, measurement]);

  useLayoutEffect(() => {
    const element = frame.current;
    if (!element || breakpoint === undefined) {
      setMeasurement(undefined);
      return;
    }
    let current: Side | undefined;
    const measure = (width: number) => {
      if (width === 0) return;
      // Once the frame is narrow on its own, use the normal threshold again.
      if (!switchesLayout || width < breakpoint) reclaimed.current = 0;
      const next = width - reclaimed.current < breakpoint ? "mobile" : "desktop";
      if (next === current) return;
      if (current && switchesLayout && element.querySelector(".tw-table-results:focus-within")) {
        element.focus({ preventScroll: true });
      }
      current = next;
      const beforeSwitch = element.offsetWidth;
      setMeasurement((previous) => previous?.side === next ? previous : { side: next, width: beforeSwitch });
    };
    measure(element.offsetWidth);
    const observer = new ResizeObserver(([entry]) => measure(entry.borderBoxSize[0].inlineSize));
    observer.observe(element, { box: "border-box" });
    return () => observer.disconnect();
  }, [frame, breakpoint, switchesLayout]);

  if (breakpoint === undefined) return undefined;
  const side = measurement?.side ?? "desktop";
  const selected = preferences.value.layout?.[side] ?? "auto";
  const automatic = side === "mobile" ? "gallery" : "table";
  return {
    // SSR and the hydrating client both use the desktop choice. A saved
    // Gallery also matches mobile Auto, so those cards need no width guard.
    value: selected === "auto" ? automatic : selected,
    pendingWidth: !measurement && switchesLayout,
    selected,
    choose(layout) {
      const next = { ...preferences.value };
      if (!preferences.controlled) {
        // Local manual choices follow resizing until Auto or Reset clears both.
        if (layout === "auto") delete next.layout;
        else next.layout = { desktop: layout, mobile: layout };
      } else {
        const overrides = { ...next.layout };
        if (layout === "auto") delete overrides[side];
        else overrides[side] = layout;
        if (overrides.desktop || overrides.mobile) next.layout = overrides;
        else delete next.layout;
      }
      preferences.change(next);
    },
  };
}
