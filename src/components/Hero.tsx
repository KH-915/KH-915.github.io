import { site } from "../data/site";
import { usePrefs } from "../providers/Preferences";
import { Arrow } from "./Icon";
import { Turntable } from "./Turntable";

export function Hero() {
  const { t } = usePrefs();
  return (
    <section id="intro" className="hero">
      <div className="container hero-grid">
        <div className="hero-copy">
          <p className="hero-meta mono">
            <span>{t.hero.meta}</span>
            <span className="dot" aria-hidden="true" />
            <span>{t.hero.role}</span>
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
