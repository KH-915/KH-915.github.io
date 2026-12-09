// Small stroke icons drawn on a 16px grid, so arrows and toggles share one weight.
type Dir = "right" | "down" | "up" | "out";

const ARROWS: Record<Dir, string> = {
  right: "M2 8h11M9 4l4 4-4 4",
  down: "M8 2v11M4 9l4 4 4-4",
  up: "M8 14V3M4 7l4-4 4 4",
  out: "M4 12l8-8M5 4h7v7",
};

export function Arrow({ dir = "right" }: { dir?: Dir }) {
  return (
    <svg className="icon" viewBox="0 0 16 16" aria-hidden="true">
      <path d={ARROWS[dir]} />
    </svg>
  );
}

export function ThemeIcon({ dark }: { dark: boolean }) {
  return dark ? (
    <svg className="icon" viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="8" cy="8" r="3" />
      <path d="M8 1v2M8 13v2M1 8h2M13 8h2M3 3l1.4 1.4M11.6 11.6L13 13M3 13l1.4-1.4M11.6 4.4L13 3" />
    </svg>
  ) : (
    <svg className="icon" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M13.5 9.5A5.5 5.5 0 1 1 6.5 2.5a4.5 4.5 0 0 0 7 7z" />
    </svg>
  );
}
