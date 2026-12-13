import { useEffect, useRef, useState } from "react";
import { usePrefs } from "../providers/Preferences";
import { Arrow } from "./Icon";
import { IdCard } from "./IdCard";

/** Full-screen ID card modal laid over the home page on every load (no route or hash change); "Continue" runs the red wipe. */
export function Intro() {
  const { t } = usePrefs();
  const [open, setOpen] = useState(true);
  // idle -> fill: the button reddens, red grows from it over the page, and 0.1 s later a hole opens from the same point and uncovers the home page
  const [phase, setPhase] = useState<"idle" | "fill">("idle");
  const fill = useRef<HTMLDivElement>(null);
  const root_ = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const behind = [document.getElementById("main"), document.querySelector(".navbar"), document.querySelector(".casual"), document.querySelector(".footer")];
    behind.forEach((el) => el?.setAttribute("inert", ""));
    button.current?.focus();
    return () => {
      document.body.style.overflow = "";
      behind.forEach((el) => el?.removeAttribute("inert"));
    };
  }, [open]);

  const dismiss = () => {
    if (phase !== "idle") return;
    // The photo and the floating items stay front-facing until now, then start turning from the front.
    document.documentElement.dataset.intro = "done";
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setOpen(false);
      return;
    }
    const b = button.current?.getBoundingClientRect();
    const x = b ? b.left + b.width / 2 : window.innerWidth / 2;
    const y = b ? b.top + b.height / 2 : window.innerHeight / 2;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    setPhase("fill");
    const el = fill.current;
    const root = root_.current;
    if (!el || !root) return setOpen(false);
    root.style.setProperty("--cx", `${x}px`);
    root.style.setProperty("--cy", `${y}px`);
    const easing = "cubic-bezier(0.65, 0, 0.35, 1)";
    el.animate(
      [{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${radius}px at ${x}px ${y}px)` }],
      { duration: 750, delay: 150, easing, fill: "both" },
    );
    // The hole cuts through the whole overlay (stage, card and red), so it trails the red edge and leaves a travelling ring.
    const wipe = root.animate([{ "--hole": "0px" }, { "--hole": `${radius + 2}px` }], {
      duration: 750,
      delay: 250,
      easing,
      fill: "both",
    });
    wipe.onfinish = () => setOpen(false);
  };

  if (!open) return null;

  return (
    <div
      ref={root_}
      className={`intro${phase !== "idle" ? " is-busy" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label={t.intro.aria}
      onKeyDown={(e) => e.key === "Escape" && dismiss()}
    >
      <IdCard
        className="id-wrap--intro"
        action={
          <button ref={button} type="button" className={`id-continue mono${phase !== "idle" ? " is-pressed" : ""}`} onClick={dismiss}>
            {t.intro.cont} <Arrow />
          </button>
        }
      />
      <div ref={fill} className="id-fill" aria-hidden="true" />
    </div>
  );
}
