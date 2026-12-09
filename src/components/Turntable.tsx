import { useEffect, useRef, useState } from "react";
import { useMediaQuery } from "../hooks";
import { usePrefs } from "../providers/Preferences";

const CX = 165;
const CY = 200;
const RATES = [1, 1.25, 1.5, 1.75];
const BASE_DEG_PER_S = 360 / 11;
const TRACK = `${import.meta.env.BASE_URL}audio/afternoon-lullaby.mp3`;
// The dial prints classic turntable marks; the real playback rates are RATES, in the same order.
const DIAL = [
  { label: "33", dx: 0, dy: 1 },
  { label: "45", dx: -1, dy: 0 },
  { label: "78", dx: 0, dy: -1 },
  { label: "91", dx: 1, dy: 0 },
];
const KNOB = { x: 359, y: 330 };
// Microgrooves: fine rings, with a wider gap like the silent band between tracks.
const GROOVES = Array.from({ length: 40 }, (_, i) => 71 + i * 1.5).filter((r) => r < 77 || r > 80);

// Record geometry, tuned in the Record Player Bench.
const REC_R = 148;
const LABEL_R = 56;
const RING_R = LABEL_R - 11; // the label text runs around this circle
const PIVOT = { x: 355, y: 76 };
const ARM_TIP = { x: 271, y: 262 };
const ARM_LEN = Math.hypot(ARM_TIP.x - PIVOT.x, ARM_TIP.y - PIVOT.y);
const ARM_ANGLE = (Math.atan2(ARM_TIP.y - PIVOT.y, ARM_TIP.x - PIVOT.x) * 180) / Math.PI;
// Where the tip lands when parked (keep PARKED_DEG equal to `.tonearm.is-parked` in styles.css).
const PARKED_DEG = -25;
const PARKED_TIP = (() => {
  const r = (PARKED_DEG * Math.PI) / 180;
  const vx = ARM_TIP.x - PIVOT.x;
  const vy = ARM_TIP.y - PIVOT.y;
  return { x: PIVOT.x + vx * Math.cos(r) - vy * Math.sin(r), y: PIVOT.y + vx * Math.sin(r) + vy * Math.cos(r) };
})();

/** Top-down turntable. The tonearm toggles play/pause; the dial steps through three speeds. */
export function Turntable() {
  const { t } = usePrefs();
  const v = t.hero.vinyl;
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [playing, setPlaying] = useState(false);
  // Counts every click, so the dial keeps turning the same way instead of unwinding on wrap-around.
  const [touched, setTouched] = useState(false);
  const [steps, setSteps] = useState(0);
  const speed = steps % RATES.length;
  const audioRef = useRef<HTMLAudioElement>(null);

  const vinylRef = useRef<SVGGElement>(null);
  const target = useRef(0);
  const spin = useRef({ angle: 0, vel: 0, raf: 0, last: 0 });

  // The record eases up to speed and coasts to a stop rather than snapping.
  useEffect(() => {
    target.current = playing && !reducedMotion ? BASE_DEG_PER_S * RATES[speed] : 0;
    const s = spin.current;
    if (s.raf) return;
    const tick = (now: number) => {
      const dt = Math.min((now - s.last) / 1000, 0.05);
      s.last = now;
      s.vel += (target.current - s.vel) * (1 - Math.exp(-dt * 4));
      s.angle = (s.angle + s.vel * dt) % 360;
      vinylRef.current?.setAttribute("transform", `rotate(${s.angle} ${CX} ${CY})`);
      if (target.current === 0 && s.vel < 0.1) {
        s.vel = 0;
        s.raf = 0;
        return;
      }
      s.raf = requestAnimationFrame(tick);
    };
    s.last = performance.now();
    s.raf = requestAnimationFrame(tick);
  }, [playing, speed, reducedMotion]);

  useEffect(() => {
    const s = spin.current;
    return () => {
      cancelAnimationFrame(s.raf);
      s.raf = 0; // a cancelled frame must not leave the loop looking "running" (StrictMode remounts)
    };
  }, []);

  useEffect(() => {
    if (audioRef.current) audioRef.current.playbackRate = RATES[speed];
  }, [speed]);

  useEffect(() => {
    const audio = audioRef.current;
    return () => audio?.pause();
  }, []);

  // Playing starts from the click itself, which is what lets the browser allow sound.
  const toggle = () => {
    setTouched(true);
    const audio = audioRef.current;
    if (playing) {
      audio?.pause();
      setPlaying(false);
      return;
    }
    setPlaying(true);
    audio?.play().catch(() => setPlaying(false));
  };

  return (
    <>
      <div className="turntable-wrap">
        <svg className="turntable" viewBox="0 24 400 352" aria-hidden="true">
          <defs>
            <linearGradient id="tt-plinth" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="0.55" stopColor="#f3f3f3" />
              <stop offset="1" stopColor="#dcdcdc" />
            </linearGradient>
            <linearGradient id="tt-panel" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#2e2e2e" />
              <stop offset="0.5" stopColor="#1a1a1a" />
              <stop offset="1" stopColor="#101010" />
            </linearGradient>
            <radialGradient id="tt-rim" cx="0.38" cy="0.32" r="0.85">
              <stop offset="0" stopColor="#3a3a3a" />
              <stop offset="1" stopColor="#0f0f0f" />
            </radialGradient>
            <radialGradient id="tt-gloss" cx="0.3" cy="0.25" r="0.9">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0.16" />
              <stop offset="0.45" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="1" stopColor="#000000" stopOpacity="0.28" />
            </radialGradient>
            <radialGradient id="tt-dial" cx="0.35" cy="0.3" r="0.9">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0.55" />
              <stop offset="0.5" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="1" stopColor="#5a4f2a" stopOpacity="0.3" />
            </radialGradient>
            <filter id="tt-soft" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="2" dy="5" stdDeviation="5" floodColor="#000" floodOpacity="0.4" />
            </filter>
            <filter id="tt-soft-sm" x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="1.5" dy="3" stdDeviation="2.2" floodColor="#000" floodOpacity="0.45" />
            </filter>
          </defs>
          <rect x="8" y="30" width="384" height="340" fill="url(#tt-plinth)" stroke="var(--ink)" strokeWidth="2" />
          <rect x="10" y="32" width="380" height="2" fill="#fff" opacity="0.8" />
          <rect x="326" y="30" width="66" height="340" fill="url(#tt-panel)" />
          <rect x="326" y="30" width="1.5" height="340" fill="#fff" opacity="0.18" />
          <rect x="150" y="348" width="34" height="12" fill="var(--red)" />

          <circle cx={CX} cy={CY} r={REC_R + 8} fill="url(#tt-rim)" filter="url(#tt-soft)" />
          <circle cx={CX} cy={CY} r={REC_R + 7} fill="none" stroke="#fff" strokeOpacity="0.14" strokeWidth="1" />
          <g ref={vinylRef}>
            <circle cx={CX} cy={CY} r={REC_R} fill="#0c0c0c" />
            {GROOVES.map((r) => (
              <circle key={r} cx={CX} cy={CY} r={r} fill="none" stroke="#2b2b2b" strokeWidth="0.7" />
            ))}
            <circle cx={CX} cy={CY} r="139" fill="none" stroke="#2b2b2b" strokeWidth="1.2" />
            <path d={`M${CX} ${CY} L${CX + REC_R - 2} ${CY - 20} A${REC_R - 1} ${REC_R - 1} 0 0 0 ${CX + REC_R * 0.83} ${CY - REC_R * 0.54} Z`} fill="#fff" opacity="0.07" />
            <path d={`M${CX} ${CY} L${CX - REC_R + 2} ${CY + 20} A${REC_R - 1} ${REC_R - 1} 0 0 0 ${CX - REC_R * 0.83} ${CY + REC_R * 0.54} Z`} fill="#fff" opacity="0.07" />
            <circle cx={CX} cy={CY} r={LABEL_R} fill="var(--red)" />
            <defs>
              <path id="label-ring" d={`M${CX - RING_R} ${CY} a${RING_R} ${RING_R} 0 1 1 ${RING_R * 2} 0 a${RING_R} ${RING_R} 0 1 1 ${-RING_R * 2} 0`} />
            </defs>
            <text className="vinyl-ring">
              <textPath href="#label-ring">PORTFOLIO · 2026 · CREATIVE SOFTWARE ENGINEER ·</textPath>
            </text>
            <text className="vinyl-name" x={CX} y={CY + 26} textAnchor="middle">KHOI CAO</text>
            {/* Spindle hole: white rim, black inside. The name sits below it. */}
            <circle cx={CX} cy={CY} r="5" fill="#0c0c0c" stroke="#f6f6f6" strokeWidth="1.6" />
          </g>
          <circle cx={CX} cy={CY} r={REC_R} fill="url(#tt-gloss)" pointerEvents="none" />

          {/* Speed dial: the ring turns so the chosen mark sits under the fixed pointer. */}
          <circle cx={KNOB.x} cy={KNOB.y} r="26" fill="#0c0c0c" filter="url(#tt-soft-sm)" />
          <g className="knob-ring" style={{ transform: `rotate(${-90 * steps}deg)` }}>
            <circle cx={KNOB.x} cy={KNOB.y} r="24" fill="#e9e5d6" stroke="#6b6b6b" strokeWidth="1" />
            {DIAL.map((d) => (
              <text
                key={d.label}
                className="knob-label"
                x={KNOB.x + d.dx * 18}
                y={KNOB.y + d.dy * 18}
                textAnchor="middle"
                dominantBaseline="central"
                style={{ transform: `rotate(${90 * steps}deg)` }}
              >
                {d.label}
              </text>
            ))}
          </g>
          <circle cx={KNOB.x} cy={KNOB.y} r="24" fill="url(#tt-dial)" pointerEvents="none" />
          <circle cx={KNOB.x} cy={KNOB.y} r="10.5" filter="url(#tt-soft-sm)" fill="#ffffff" stroke="#9a9fa3" strokeWidth="1.2" />
          <polygon points={`${KNOB.x},${KNOB.y + 28} ${KNOB.x - 4},${KNOB.y + 35} ${KNOB.x + 4},${KNOB.y + 35}`} fill="#f6f6f6" />
          <text className="knob-sign" x="340" y="364" textAnchor="middle">−</text>
          <text className="knob-sign" x="378" y="364" textAnchor="middle">+</text>

          {/* Arm rest: the clip the tonearm parks in. */}
          <g transform={`translate(${PARKED_TIP.x.toFixed(1)} ${(PARKED_TIP.y + 4).toFixed(1)})`}>
            <rect x="-8" y="-4" width="16" height="22" rx="2" fill="#4a4a4a" />
            <rect x="-4" y="-4" width="8" height="14" rx="1" fill="#171717" />
            <rect x="-8" y="14" width="16" height="4" rx="1" fill="var(--red)" />
          </g>

          {/* Tonearm: parked off the record when paused, lowered onto it when playing. Drawn along +x. */}
          <g className={`tonearm${playing ? "" : " is-parked"}`} onClick={toggle} filter="url(#tt-soft-sm)">
            <g transform={`translate(${PIVOT.x} ${PIVOT.y}) rotate(${ARM_ANGLE.toFixed(2)})`}>
              <line x1="0" y1="0" x2={ARM_LEN} y2="0" stroke="transparent" strokeWidth="30" strokeLinecap="round" />
              {/* Counterweight with grip rings and a red band */}
              <rect x="-38" y="-10" width="26" height="20" rx="3" fill="#a9a9a9" stroke="#171717" strokeWidth="1" />
              <path d="M-33 -10V10M-27 -10V10M-21 -10V10" stroke="#5a5a5a" strokeWidth="1.2" />
              <rect x="-15" y="-10" width="4" height="20" fill="var(--red)" />
              {/* Arm tube: light body, bright top edge, shaded underside */}
              <rect x="0" y="-4" width={ARM_LEN - 34} height="8" rx="4" fill="#e4e4e4" stroke="#171717" strokeWidth="1" />
              <rect x="6" y="-3" width={ARM_LEN - 46} height="1.6" rx="0.8" fill="#ffffff" />
              <rect x="6" y="1.4" width={ARM_LEN - 46} height="2" rx="1" fill="#8a8a8a" />
              <rect x={ARM_LEN - 42} y="-5.5" width="6" height="11" rx="1" fill="#c4c4c4" stroke="#171717" strokeWidth="1" />
              {/* Headshell, cartridge, stylus and finger lift */}
              <path
                d={`M${ARM_LEN - 36} -3 L${ARM_LEN - 30} -9 H${ARM_LEN + 6} L${ARM_LEN + 9} -6 V6 L${ARM_LEN + 6} 9 H${ARM_LEN - 30} L${ARM_LEN - 36} 3 Z`}
                fill="#f4f4f4"
                stroke="#171717"
                strokeWidth="1.2"
              />
              <rect x={ARM_LEN - 2} y="-6" width="12" height="12" fill="#3a3a3a" stroke="#171717" strokeWidth="1" />
              <rect x={ARM_LEN + 3} y="-3" width="4" height="6" fill="var(--red)" />
              <path d={`M${ARM_LEN - 20} -9 V-17 H${ARM_LEN - 8}`} fill="none" stroke="#e8e8e8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <path d={`M${ARM_LEN - 20} -9 V-17 H${ARM_LEN - 8}`} fill="none" stroke="#171717" strokeWidth="0.6" strokeLinecap="round" strokeLinejoin="round" opacity="0.5" />
              {/* Pivot housing */}
              <circle r="14" fill="#f6f6f6" stroke="#171717" strokeWidth="2" />
              <circle r="5" fill="#171717" />
            </g>
          </g>
        </svg>

        <div className={`tt-cta${touched ? " is-gone" : ""}`} aria-hidden="true">
          <span className="tt-cta-label mono">
            {v.cta}
            <svg className="tt-cta-arrow" viewBox="0 0 10 10" shapeRendering="crispEdges" aria-hidden="true">
              <path d="M5 0V9M1 5l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="2.2" />
            </svg>
          </span>
        </div>

        <button type="button" className="tt-btn tt-arm" onClick={toggle} aria-pressed={playing} aria-label={playing ? v.pause : v.play} />
        <button
          type="button"
          className="tt-btn tt-knob"
          onClick={() => setSteps((n) => n + 1)}
          aria-label={`${v.speed}: ${RATES[speed]}×`}
        />
      </div>
      <audio ref={audioRef} src={TRACK} preload="none" onEnded={() => setPlaying(false)} />
      <p className="tt-hint mono muted">{v.hint}</p>
    </>
  );
}
