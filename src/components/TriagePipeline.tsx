import { useCallback, useEffect, useRef, useState } from "react";
import { usePrefs } from "../providers/Preferences";

const W = 960;
const H = 320;
const Y = 160;
const X = [135, 365, 595, 825];
const START = 60;
const ZOOM = 5;
const DURATION = 5200;

const ease = (p: number) => 1 - Math.pow(1 - p, 3);

/** Request → model → category → agent check. The camera starts on the arrow tip and pulls back as the arrow reaches each step. */
export function TriagePipeline() {
  const { t } = usePrefs();
  const [p, setP] = useState(0);
  const raf = useRef(0);

  const play = useCallback(() => {
    cancelAnimationFrame(raf.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setP(1);
      return;
    }
    const t0 = performance.now();
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / DURATION);
      setP(ease(k));
      if (k < 1) raf.current = requestAnimationFrame(tick);
    };
    setP(0);
    raf.current = requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    play();
    return () => cancelAnimationFrame(raf.current);
  }, [play]);

  const tip = START + (X[3] - START) * p;
  const cx = tip + (W / 2 - tip) * p;
  const s = 1 + (ZOOM - 1) * (1 - p) * (1 - p);
  const cam = `translate(${W / 2 - cx * s} ${H / 2 - Y * s}) scale(${s})`;
  const steps = t.triage.steps;

  return (
    <div className="triage-stage">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t.triage.aria} preserveAspectRatio="xMidYMid meet">
        <g transform={cam}>
          <line x1={START} y1={Y} x2={X[3]} y2={Y} className="tp-rail" />
          <line x1={START} y1={Y} x2={tip} y2={Y} className="tp-arrow" />
          <path d={`M${tip - 12} ${Y - 9}L${tip} ${Y}L${tip - 12} ${Y + 9}`} className="tp-head" />
          {steps.map((step, i) => {
            const on = tip >= X[i] - 56;
            const last = i === steps.length - 1;
            return (
              <g key={step.title} className={`tp-node${on ? " is-on" : ""}${last ? " is-hot" : ""}`}>
                <rect x={X[i] - 76} y={Y - 54} width={152} height={108} />
                <text x={X[i]} y={Y - 14} className="tp-title">{step.title}</text>
                <text x={X[i]} y={Y + 32} className="tp-sub">{step.sub}</text>
                <text x={X[i]} y={Y - 74} className="tp-num">0{i + 1}</text>
              </g>
            );
          })}
        </g>
      </svg>
      <button type="button" className="triage-replay mono" onClick={play}>
        {t.triage.replay}
      </button>
    </div>
  );
}
