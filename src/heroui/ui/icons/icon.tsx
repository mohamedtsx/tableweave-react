const paths = {
  "chevron-start": "m10 4-4 4 4 4",
  "chevron-end": "m6 4 4 4-4 4",
  check: "m3.5 8 3 3 6-6",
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
