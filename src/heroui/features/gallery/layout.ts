import { useLayoutEffect, useState } from "react";
import type { RefObject } from "react";

type Layout = "table" | "gallery";

export interface LayoutChoice {
  value: Layout;
  choose: (layout: Layout) => void;
}

export function useLayoutChoice(frame: RefObject<HTMLElement | null>, breakpoint?: number): LayoutChoice | undefined {
  const [override, choose] = useState<Layout>();
  const [responsive, setResponsive] = useState<Layout>("table");

  useLayoutEffect(() => {
    const element = frame.current;
    if (!element || breakpoint === undefined || override) return;
    let current: Layout | undefined;
    const measure = (width: number) => {
      const next = width < breakpoint ? "gallery" : "table";
      if (width === 0 || next === current) return;
      if (current && element.querySelector(".tw-table-results:focus-within")) element.focus({ preventScroll: true });
      current = next;
      setResponsive(next);
    };
    measure(element.offsetWidth);
    const observer = new ResizeObserver(([entry]) => measure(entry.borderBoxSize[0].inlineSize));
    observer.observe(element, { box: "border-box" });
    return () => observer.disconnect();
  }, [frame, breakpoint, override]);

  return breakpoint === undefined ? undefined : { value: override ?? responsive, choose };
}
