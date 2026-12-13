import { useEffect, useRef, type ReactNode } from "react";
import { usePrefs } from "../providers/Preferences";

const SLICES = [-0.4, -0.27, -0.13, 0, 0.13, 0.27, 0.4];

type Pose = { ry: number; rx: number; vy: number; vx: number; id: number; raf: number };

/**
 * The 3D ID card: drag to spin it freely in any direction (it keeps coasting and stays where it is left),
 * double-click to stand it upright again. `action` is rendered on the front face (the intro's Continue button).
 * The parent supplies the size; everything inside scales with this wrapper's width.
 */
export function IdCard({ action, className = "" }: { action?: ReactNode; className?: string }) {
  const { t } = usePrefs();
  const card = useRef<HTMLDivElement>(null);
  const pose = useRef<Pose>({ ry: 0, rx: 0, vy: 0, vx: 0, id: -1, raf: 0 });

  useEffect(() => {
    const p = pose.current;
    return () => cancelAnimationFrame(p.raf);
  }, []);

  const apply = () => {
    const p = pose.current;
    card.current?.style.setProperty("--ry", `${p.ry}deg`);
    card.current?.style.setProperty("--rx", `${p.rx}deg`);
  };

  const coast = () => {
    const p = pose.current;
    p.ry += p.vy;
    p.rx += p.vx;
    p.vy *= 0.95;
    p.vx *= 0.95;
    apply();
    p.raf = Math.abs(p.vy) + Math.abs(p.vx) > 0.05 ? requestAnimationFrame(coast) : 0;
  };

  const onDown = (e: React.PointerEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    const p = pose.current;
    cancelAnimationFrame(p.raf);
    p.raf = 0;
    p.id = e.pointerId;
    p.vy = p.vx = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
    card.current?.classList.add("is-dragging");
  };

  const onMove = (e: React.PointerEvent<HTMLElement>) => {
    const p = pose.current;
    if (p.id !== e.pointerId) return;
    p.vy = e.movementX * 0.6;
    p.vx = -e.movementY * 0.6;
    p.ry += p.vy;
    p.rx += p.vx;
    apply();
  };

  const onUp = (e: React.PointerEvent<HTMLElement>) => {
    const p = pose.current;
    if (p.id !== e.pointerId) return;
    p.id = -1;
    card.current?.classList.remove("is-dragging");
    p.raf = requestAnimationFrame(coast);
  };

  const reset = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest("button")) return;
    const p = pose.current;
    cancelAnimationFrame(p.raf);
    p.raf = 0;
    p.vy = p.vx = 0;
    p.ry = Math.round(p.ry / 360) * 360;
    p.rx = Math.round(p.rx / 360) * 360;
    card.current?.classList.add("is-easing");
    apply();
    p.ry = p.rx = 0;
    requestAnimationFrame(() => requestAnimationFrame(apply));
    window.setTimeout(() => card.current?.classList.remove("is-easing"), 950);
  };

  return (
    <div className={`id-wrap ${className}`}>
      <div
        ref={card}
        className="id-card"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onDoubleClick={reset}
      >
        <article className="id-face id-front">
          <div className="id-shapes" aria-hidden="true">
            <i className="id-circle" />
            <i className="id-half" />
          </div>
          <div className="id-info">
            <div className="id-field">
              <small className="mono">{t.intro.nameLabel}</small>
              <strong>{t.intro.name}</strong>
            </div>
            <div className="id-field id-dob">
              <small className="mono">{t.intro.dobLabel}</small>
              <strong>{t.intro.dob}</strong>
            </div>
            <div className="id-field id-study">
              <small className="mono">{t.intro.studyLabel}</small>
              <strong>{t.intro.study}</strong>
            </div>
          </div>
          <figure className="id-photo">
            <div className="id-pic">
              <img src={`${import.meta.env.BASE_URL}img/khoi-id.webp`} width={200} height={200} alt={t.intro.photoAlt} draggable={false} />
            </div>
          </figure>
          {action}
        </article>
        <div className="id-face id-back" aria-hidden="true">
          <i className="id-stripe" />
          <i className="id-holo" />
          <i className="id-back-circle" />
          <i className="id-back-half" />
        </div>
        {/* The rim: thin rounded slices stacked through the thickness, so the corners stay curved. */}
        {SLICES.map((k) => (
          <i key={k} className="id-slice" aria-hidden="true" style={{ transform: `translateZ(calc(var(--t) * ${k}))` }} />
        ))}
      </div>
      <p className="id-hint mono">{t.intro.dragHint}</p>
    </div>
  );
}
