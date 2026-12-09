import type React from "react";
/**
 * Flat Bauhaus block compositions. Colours come from the existing palette tokens
 * (--red, --ink, --tone, --surface), so they follow the light/dark theme.
 */
type Variant = "about" | "capabilities" | "education" | "contact";

const sectionShapes: Record<Variant, React.ReactElement> = {
  about: (
    <>
      <circle className="s-red" cx="150" cy="150" r="150" />
      <path className="s-ink" d="M150 330 A120 120 0 0 1 150 570 Z" />
    </>
  ),
  capabilities: (
    <>
      <rect className="s-tone" x="60" y="0" width="140" height="260" />
      <polygon className="s-ink" points="0,260 200,260 0,460" />
      <rect className="s-red" x="0" y="0" width="60" height="60" />
    </>
  ),
  education: (
    <>
      <circle className="s-tone" cx="140" cy="140" r="140" />
      <rect className="s-red" x="140" y="140" width="110" height="110" />
      <path className="s-ink" d="M0 300 A110 110 0 0 1 220 300 Z" />
    </>
  ),
  contact: (
    <>
      <polygon className="s-red" points="0,0 320,0 0,320" />
      <circle className="s-ink" cx="260" cy="380" r="90" />
      <rect className="s-tone" x="170" y="470" width="150" height="70" />
    </>
  ),
};

/** Decorative corner cluster for a section. Sits behind content; never carries text. */
export function Shapes({ variant }: { variant: Variant }) {
  return (
    <svg className={`shapes shapes-${variant}`} viewBox="0 0 320 580" data-reveal="shape" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
      {sectionShapes[variant]}
    </svg>
  );
}
