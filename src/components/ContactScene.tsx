import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { useMediaQuery } from "../hooks";

const HeroScene = lazy(() => import("./HeroScene"));

export function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/** The 3D form, parked at the end of the page. three.js loads only once this nears the viewport. */
export function ContactScene() {
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const ref = useRef<HTMLDivElement>(null);
  const [load, setLoad] = useState(false);

  useEffect(() => {
    if (!hasWebGL()) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setLoad(true);
          io.disconnect();
        }
      },
      { rootMargin: "400px" },
    );
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="contact-scene" aria-hidden="true">
      {load && (
        <Suspense fallback={null}>
          <HeroScene animate={!reducedMotion} />
        </Suspense>
      )}
    </div>
  );
}
