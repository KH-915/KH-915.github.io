import { usePrefs } from "../providers/Preferences";

/** A relaxed, everyday photo standing on the footer line. */
export function Casual() {
  const { t } = usePrefs();
  return (
    <section className="casual" aria-label={t.casual.alt}>
      <div className="container casual-grid">
        <h2 className="display casual-title" data-reveal>
          {t.casual.titleA} <em>{t.casual.titleB}</em>
        </h2>
        <div className="casual-figure" data-reveal style={{ "--i": 1 } as React.CSSProperties}>
          <i className="casual-circle" aria-hidden="true" />
          <i className="casual-half" aria-hidden="true" />
          <img
            src={`${import.meta.env.BASE_URL}img/khoi-casual.webp`}
            width={525}
            height={1000}
            alt={t.casual.alt}
            loading="lazy"
            decoding="async"
          />
        </div>
      </div>
    </section>
  );
}
