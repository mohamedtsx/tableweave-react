import { useLayoutEffect, useRef, useState } from "react";
import type { RefObject } from "react";

type Layout = "table" | "gallery";

export interface LayoutChoice {
  value: Layout;
  choose: (layout: Layout) => void;
}

export function useLayoutChoice(frame: RefObject<HTMLElement | null>, breakpoint?: number): LayoutChoice | undefined {
  const [override, choose] = useState<Layout>();
  const [narrowWidth, setNarrowWidth] = useState<number>();
  const reclaimed = useRef(0);

  useLayoutEffect(() => {
    // Shorter cards can remove an ancestor's scrollbar. Measure only the gain
    // at the switch so an ordinary one-pixel resize still crosses the breakpoint.
    reclaimed.current = narrowWidth !== undefined && frame.current
      ? Math.max(0, frame.current.offsetWidth - narrowWidth) : 0;
  }, [frame, narrowWidth]);

  useLayoutEffect(() => {
    const element = frame.current;
    if (!element || breakpoint === undefined || override) {
      setNarrowWidth(undefined);
      return;
    }
    let current: Layout | undefined;
    const measure = (width: number) => {
      if (width === 0) return;
      // Once the cards are narrow on their own, use the normal threshold again.
      if (width < breakpoint) reclaimed.current = 0;
      const next = width - reclaimed.current < breakpoint ? "gallery" : "table";
      if (next === current) return;
      if (current && element.querySelector(".tw-table-results:focus-within")) element.focus({ preventScroll: true });
      current = next;
      setNarrowWidth(next === "gallery" ? element.offsetWidth : undefined);
    };
    measure(element.offsetWidth);
    const observer = new ResizeObserver(([entry]) => measure(entry.borderBoxSize[0].inlineSize));
    observer.observe(element, { box: "border-box" });
    return () => observer.disconnect();
  }, [frame, breakpoint, override]);

  return breakpoint === undefined ? undefined : { value: override ?? (narrowWidth === undefined ? "table" : "gallery"), choose };
}
