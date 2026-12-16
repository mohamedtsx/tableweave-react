import { useLayoutEffect, useRef } from "react";
import type { ReactNode } from "react";

function fitOverlay(toolbar: HTMLElement, bar: HTMLElement, first: HTMLElement, controls: HTMLElement) {
  const buttons = controls.getBoundingClientRect();
  const item = first.getBoundingClientRect();
  const { direction, columnGap } = getComputedStyle(toolbar);
  const gap = Number.parseFloat(columnGap) || 0;
  const sameLine = buttons.top < item.bottom && buttons.bottom > item.top;
  if (sameLine) {
    const anchor = bar.getBoundingClientRect();
    const space = direction === "rtl" ? anchor.right - buttons.right : buttons.left - anchor.left;
    bar.style.setProperty("--tw-toolbar-overlay-limit", `${Math.max(0, space - gap)}px`);
  }

  const tooNarrow = sameLine && bar.scrollWidth > bar.clientWidth;
  if (!sameLine || tooNarrow) bar.style.removeProperty("--tw-toolbar-overlay-limit");

  // Keep the controls reachable if the bar cannot fit beside them or reaches their next line.
  const bounds = bar.getBoundingClientRect();
  const overlapsInline = bounds.left < buttons.right && bounds.right > buttons.left;
  const shift = (!sameLine || tooNarrow) && overlapsInline
    ? Math.min(0, buttons.top - toolbar.getBoundingClientRect().top - bar.offsetTop - bar.offsetHeight - gap)
    : 0;
  bar.style.setProperty("--tw-toolbar-overlay-shift", `${shift}px`);
}

export function Toolbar({ presets, refresh, selectable, bulk, query, settings, actions }: {
  presets?: ReactNode;
  refresh?: ReactNode;
  selectable: boolean;
  bulk?: (restoreFocus: () => void) => ReactNode;
  query?: ReactNode;
  settings?: ReactNode;
  actions?: ReactNode;
}) {
  const toolbar = useRef<HTMLDivElement>(null);
  const controls = useRef<HTMLDivElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const restore = useRef(false);

  useLayoutEffect(() => {
    const region = toolbar.current;
    if (!region) return;
    const slots = Array.from(region.querySelectorAll<HTMLElement>("[data-tw-preset]"));
    const firstItem = slots[0] ?? region.querySelector<HTMLElement>(".tw-toolbar-spacer");
    const buttons = controls.current;
    const bar = overlay.current;
    const clear = bar?.querySelector<HTMLElement>("[data-tw-clear-selection]");

    const update = () => {
      if (bar && buttons && firstItem) fitOverlay(region, bar, firstItem, buttons);
      else if (bar) {
        bar.style.removeProperty("--tw-toolbar-overlay-limit");
        bar.style.removeProperty("--tw-toolbar-overlay-shift");
      }
      const box = bar?.getBoundingClientRect();
      for (const slot of slots) {
        const rect = slot.getBoundingClientRect();
        const covered = !!box && box.left < rect.right && box.right > rect.left && box.top < rect.bottom && box.bottom > rect.top;
        if (covered && slot.contains(document.activeElement)) clear?.focus({ preventScroll: true });
        slot.inert = covered;
      }
    };

    // The previous effect clears inert slots when the bar disappears.
    if (bar) update();
    if (restore.current && !bar) {
      restore.current = false;
      const first = region.querySelector<HTMLElement>(
        '[data-tw-preset] :is(button, input, [role="tab"]):not([tabindex="-1"], :disabled, [aria-disabled="true"], [type="hidden"])',
      );
      (first ?? region.closest<HTMLElement>(".tw-table-frame"))?.focus({ preventScroll: true });
    }
    if (!bar) return;
    const observer = new ResizeObserver(update);
    for (const element of [region, bar, ...slots]) observer.observe(element);
    if (buttons) observer.observe(buttons);
    return () => { observer.disconnect(); for (const slot of slots) slot.inert = false; };
  });

  if (!presets && !refresh && !selectable && !query && !settings && !actions) return null;
  return <div className="tw-table-tools" data-selectable={selectable || undefined} ref={toolbar}>
    {presets ?? (selectable && <div className="tw-toolbar-spacer" aria-hidden="true" />)}
    {refresh}
    {bulk && <div className="tw-toolbar-overlay" ref={overlay}>{bulk(() => {
      restore.current = overlay.current?.contains(document.activeElement) ?? false;
    })}</div>}
    {(query || settings || actions) && <div className="tw-toolbar-controls" ref={controls}>
      {query && <div className="tw-toolbar-group">{query}</div>}
      {settings}
      {actions && <div className="tw-toolbar-group">{actions}</div>}
    </div>}
  </div>;
}
