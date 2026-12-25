import { useLayoutEffect, useRef } from "react";
import type { ReactNode } from "react";
import { RefreshIndicator } from "../features/recovery/recovery.js";

// Keep focus and progress out of fields hidden by the floating bar.
function trackCoverage(toolbar: HTMLElement, bar: HTMLElement, onPendingCovered: (covered: boolean) => void) {
  const slots = Array.from(toolbar.querySelectorAll<HTMLElement>("[data-tw-preset]"));
  const update = () => {
    const box = bar.getBoundingClientRect();
    for (const slot of slots) {
      const rect = slot.getBoundingClientRect();
      const covered = box.left < rect.right && box.right > rect.left && box.top < rect.bottom && box.bottom > rect.top;
      if (covered && slot.contains(document.activeElement)) bar.querySelector("button")?.focus({ preventScroll: true });
      slot.inert = covered;
    }
    onPendingCovered(slots.some((slot) => slot.inert && slot.hasAttribute("data-pending")));
  };
  update();
  const observer = new ResizeObserver(update);
  for (const element of [toolbar, bar, ...slots]) observer.observe(element);
  return () => {
    observer.disconnect();
    for (const slot of slots) slot.inert = false;
  };
}

export function Toolbar({ presets, selectable, bulk, tools, actions, pending, onPendingCovered }: {
  presets?: ReactNode;
  selectable: boolean;
  bulk?: (restoreFocus: () => void) => ReactNode;
  tools?: ReactNode;
  actions?: ReactNode;
  pending: boolean;
  onPendingCovered: (covered: boolean) => void;
}) {
  const toolbar = useRef<HTMLDivElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const restore = useRef(false);
  useLayoutEffect(() => {
    if (toolbar.current && overlay.current && presets) return trackCoverage(toolbar.current, overlay.current, onPendingCovered);
    onPendingCovered(false);
    if (!restore.current || !toolbar.current || bulk) return;
    restore.current = false;
    const first = toolbar.current.querySelector<HTMLElement>(
      '[data-tw-preset] :is(button, input, [role="tab"]):not([tabindex="-1"], :disabled, [aria-disabled="true"], [type="hidden"])',
    );
    (first ?? toolbar.current.closest<HTMLElement>(".tw-table-frame"))?.focus({ preventScroll: true });
  }, [bulk, presets, onPendingCovered]);

  if (!presets && !selectable && !tools && !actions) return null;
  return (
    <div className="tw-table-tools" ref={toolbar}>
      {bulk && <div ref={overlay} className="tw-toolbar-overlay">{bulk(() => { restore.current = true; })}</div>}
      {presets ?? (selectable && <div className="tw-selection-slot" aria-hidden="true" />)}
      {(tools || actions) && (
        <div className="tw-toolbar-controls">
          <div className="tw-toolbar-group">
            <RefreshIndicator active={pending} />
            {tools}
          </div>
          {actions && <div className="tw-toolbar-actions">{actions}</div>}
        </div>
      )}
    </div>
  );
}
