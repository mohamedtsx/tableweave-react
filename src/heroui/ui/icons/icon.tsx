const paths = {
  "chevron-start": "m10 4-4 4 4 4",
  "chevron-end": "m6 4 4 4-4 4",
  check: "m3.5 8 3 3 6-6",
  reset: "M2 2.5V6h3.5M2 6a6 6 0 1 1 .5 5",
  auto: "M7.5 10.5h-6v-8h11V5M6 10.5v3M4 13.5h4M10 7h4.5v6.5H10z",
  table: "M2 2.5h12v11H2zM2 6h12M2 9.75h12M6 6v7.5",
  gallery: "M2 2h4.5v4.5H2zM9.5 2H14v4.5H9.5zM2 9.5h4.5V14H2zM9.5 9.5H14V14H9.5z",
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
