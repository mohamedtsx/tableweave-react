const paths = {
  "chevron-start": "m10 4-4 4 4 4",
  "chevron-end": "m6 4 4 4-4 4",
  check: "m3.5 8 3 3 6-6",
  duplicate: "M5 5V3.5A1.5 1.5 0 0 1 6.5 2h6A1.5 1.5 0 0 1 14 3.5v6a1.5 1.5 0 0 1-1.5 1.5H11 M3.5 5h6A1.5 1.5 0 0 1 11 6.5v6A1.5 1.5 0 0 1 9.5 14h-6A1.5 1.5 0 0 1 2 12.5v-6A1.5 1.5 0 0 1 3.5 5Z",
  negate: "M2 5h12m-3-3 3 3-3 3M14 11H2m3-3-3 3 3 3",
};

type MaskName = "settings" | "close" | "sort" | "trash" | "info" | "chevron-down" | "filter";
type IconName = keyof typeof paths | MaskName;

export function Icon({ name, className }: { name: IconName; className?: string }) {
  const extraClass = className ? ` ${className}` : "";
  if (!(name in paths)) {
    return <span aria-hidden="true" className={`tw-icon-mask tw-icon-${name}${extraClass}`} />;
  }

  return (
    <svg className={name.startsWith("chevron-") ? `tw-icon-directional${extraClass}` : className} aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d={paths[name as keyof typeof paths]} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
