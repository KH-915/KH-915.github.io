import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { site } from "../data/site";
import { useMediaQuery } from "../hooks";
import { usePrefs } from "../providers/Preferences";
import { hasWebGL } from "./ContactScene";
import { Arrow } from "./Icon";
import { Turntable } from "./Turntable";

const PixelItems = lazy(() => import("./PixelItems"));

const FLOAT_SLICES = [-0.4, -0.2, 0, 0.2, 0.4];

/** Name banner; `--p` (0 to 1) is how far it has scrolled away, and the CSS collapses it accordingly. */
function Banner() {
  const { t } = usePrefs();
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const ref = useRef<HTMLDivElement>(null);
  const [items, setItems] = useState(false);
  useEffect(() => setItems(hasWebGL()), []);
  useEffect(() => {
    const el = ref.current!;
    let raf = 0;
    const update = () => {
      raf = 0;
      el.style.setProperty("--p", Math.min(1, Math.max(0, window.scrollY / (el.offsetHeight * 0.9))).toFixed(3));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={ref} className="hero-banner">
      <div className="hero-banner-inner">
        <div className="hero-banner-text">
          <p className="hero-banner-name display">
            <span>{t.hero.nameA}</span>
            <em>{t.hero.nameB}</em>
          </p>
          <p className="hero-banner-role">{t.hero.role}</p>
        </div>
        <div className="float-photo">
          <div className="float-bob">
            <div className="float-spin">
              <figure className="float-face float-front">
                <img src={`${import.meta.env.BASE_URL}img/khoi-id.webp`} width={200} height={200} alt={t.intro.photoAlt} />
              </figure>
              <div className="float-face float-back" aria-hidden="true" />
              {FLOAT_SLICES.map((k) => (
                <i key={k} className="float-slice" aria-hidden="true" style={{ transform: `translateZ(calc(var(--ft) * ${k}))` }} />
              ))}
            </div>
          </div>
          <i className="float-shadow" aria-hidden="true" />
        </div>
      </div>
      {items && (
        <Suspense fallback={null}>
          <PixelItems animate={!reducedMotion} />
        </Suspense>
      )}
    </div>
  );
}

export function Hero() {
  const { t } = usePrefs();
  return (
    <section id="intro" className="hero">
      <Banner />
      <div className="container hero-grid">
        <div className="hero-copy">
          <p className="hero-meta mono">
            <span>{t.hero.meta}</span>
          </p>
          <h1 className="display hero-title">
            <span className="line"><span>{t.hero.titleA}</span></span>{" "}
            <span className="line"><span>{t.hero.titleB} <em>{t.hero.titleAccent}</em></span></span>
          </h1>
          <p className="hero-lead">{t.hero.lead}</p>
          <div className="hero-ctas">
            <a href="#work" className="btn btn-primary">
              {t.hero.explore} <Arrow dir="down" />
            </a>
            {site.cv && (
              <a href={site.cv} className="btn btn-ghost" download>
                {t.hero.cv} <Arrow dir="down" />
              </a>
            )}
            <a href="#contact" className="btn btn-ghost">
              {t.contact.cta} <Arrow />
            </a>
          </div>
          <p className="status mono">
            <span className="status-mark" aria-hidden="true" />
            {t.hero.status}
          </p>
        </div>

        <div className="hero-visual">
          <Turntable />
        </div>
      </div>

      <div className="container hero-foot mono">
        <a href="#work" className="scroll-hint">
          {t.hero.scroll} <Arrow dir="down" />
        </a>
        <span>{t.hero.location}</span>
      </div>
    </section>
  );
}
