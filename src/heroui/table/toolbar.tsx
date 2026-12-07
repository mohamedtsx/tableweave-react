import { useLayoutEffect, useRef } from "react";
import type { ReactNode } from "react";

export function Toolbar({ presets, selectable, bulk, query, settings, actions }: {
  presets?: ReactNode;
  selectable: boolean;
  bulk?: (restoreFocus: () => void) => ReactNode;
  query?: ReactNode;
  settings?: ReactNode;
  actions?: ReactNode;
}) {
  const start = useRef<HTMLDivElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const restore = useRef(false);

  useLayoutEffect(() => {
    const region = start.current;
    if (!region) return;
    const slots = Array.from(region.querySelectorAll<HTMLElement>("[data-tw-preset]"));
    const bar = overlay.current;
    const clear = bar?.querySelector<HTMLElement>("[data-tw-clear-selection]");

    function update() {
      const box = bar?.getBoundingClientRect();
      for (const slot of slots) {
        const rect = slot.getBoundingClientRect();
        const covered = !!box && box.left < rect.right && box.right > rect.left && box.top < rect.bottom && box.bottom > rect.top;
        if (covered && slot.contains(document.activeElement)) clear?.focus({ preventScroll: true });
        slot.inert = covered;
      }
    }

    update();
    if (restore.current && !bar) {
      restore.current = false;
      const first = region.querySelector<HTMLElement>(
        ':is(button, input, [role="tab"]):not([tabindex="-1"], :disabled, [aria-disabled="true"], [type="hidden"])',
      );
      (first ?? region.closest<HTMLElement>(".tw-table-frame"))?.focus({ preventScroll: true });
    }
    if (!bar || !slots.length) return;
    const observer = new ResizeObserver(update);
    for (const element of [region, bar, ...slots]) observer.observe(element);
    return () => { observer.disconnect(); for (const slot of slots) slot.inert = false; };
  });

  if (!presets && !selectable && !query && !settings && !actions) return null;
  return <div className="tw-table-tools">
    {(presets || selectable) && <div className="tw-toolbar-start" data-selectable={selectable || undefined} ref={start}>
      {presets}
      {bulk && <div className="tw-toolbar-overlay" ref={overlay}>{bulk(() => {
        restore.current = overlay.current?.contains(document.activeElement) ?? false;
      })}</div>}
    </div>}
    {query && <div className="tw-toolbar-group">{query}</div>}
    {settings}
    {actions && <div className="tw-toolbar-group">{actions}</div>}
  </div>;
}
