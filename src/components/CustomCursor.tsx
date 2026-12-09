import { useEffect, useRef, useState, type ReactElement } from "react";
import { useMediaQuery } from "../hooks";

type CursorState = "default" | "pointer" | "project" | "drag" | "native";

// 8-bit sprites on a 16×16 grid: "#" = ink, "o" = fill, "r" = red.
const SPRITES: Record<Exclude<CursorState, "native">, string[]> = {
  default: [
    "#", "##", "#o#", "#oo#", "#ooo#", "#oooo#", "#ooooo#", "#oooooo#",
    "#ooooooo#", "#oooo#####", "#oo#oo#", "#o# #oo#", "##  #oo#", "#    #oo#", "      ##",
  ],
  pointer: [
    "    ##", "   #oo#", "   #oo#", "   #oo#", "   #oo###", "   #oo#oo###", "## #oo#oo#oo#",
    "#oo#ooooooooo#", "#ooooooooooo#", " #oooooooooo#", "  #ooooooooo#", "  #oooooooo#",
    "   #ooooooo#", "   #rrrrrrr#", "   #########",
  ],
  project: [
    "#", "##", "#o#", "#oo#", "#ooo#", "#oooo#", "#ooooo#", "#oooooo#",
    "#ooooooo#", "#oooo#####", "#oo#oo#  rr", "#o# #oo#  rr", "##  #oo#rrrrr", "#    #oo# rr", "      ## rr",
  ],
  drag: [
    "", "", "   ## ## ##", "  #oo#oo#oo##", "  #oo#oo#oo#o#", "## #ooooooooo#", "#oo#ooooooooo#",
    "#ooooooooooo#", " #oooooooooo#", "  #ooooooooo#", "  #oooooooo#", "   #ooooooo#",
    "   #rrrrrrr#", "   #########",
  ],
};

function Sprite({ rows }: { rows: string[] }) {
  const cells: ReactElement[] = [];
  rows.forEach((row, y) =>
    [...row].forEach((c, x) => {
      if (c === " ") return;
      const cls = c === "#" ? "px-ink" : c === "r" ? "px-red" : "px-fill";
      cells.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" className={cls} />);
    }),
  );
  return (
    <svg viewBox="0 0 16 16" width="32" height="32" shapeRendering="crispEdges">
      {cells}
    </svg>
  );
}

/** Pixel-art cursor for fine pointers only. Native cursor stays on inputs and text fields. */
export function CustomCursor() {
  const finePointer = useMediaQuery("(hover: hover) and (pointer: fine)");
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<CursorState>("default");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!finePointer) return;
    document.documentElement.classList.add("has-custom-cursor");

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      ref.current!.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      setVisible(true);
      const el = e.target as Element;
      if (el.closest("input, textarea, select, [contenteditable]")) setState("native");
      else if (e.buttons === 1) setState("drag");
      else if (el.closest("[data-cursor='project']")) setState("project");
      else if (el.closest("a, button, summary, label, [role='button']")) setState("pointer");
      else setState("default");
    };
    const onLeave = () => setVisible(false);
    const onDown = () => setState((s) => (s === "native" ? s : "drag"));

    // Top-layer elements stack in the order they were shown, so re-show the cursor
    // whenever a modal opens to keep it on top.
    const raise = () => {
      const el = ref.current as (HTMLDivElement & { showPopover?: () => void; hidePopover?: () => void }) | null;
      if (!el?.showPopover) return;
      try {
        if (el.matches(":popover-open")) el.hidePopover?.();
        el.showPopover();
      } catch {
        /* unsupported: cursor stays under the modal */
      }
    };
    raise();
    window.addEventListener("modal-open", raise);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown);
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      document.documentElement.classList.remove("has-custom-cursor");
      window.removeEventListener("modal-open", raise);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [finePointer]);

  if (!finePointer) return null;
  const show = visible && state !== "native";
  // Hotspot: arrow tip is the top-left; the hand's fingertip sits ~8px in.
  const offset = state === "pointer" || state === "drag" ? "-8px" : "0px";

  return (
    <div ref={ref} className="cursor" {...{ popover: "manual" }} aria-hidden="true" style={{ opacity: show ? 1 : 0 }}>
      <div style={{ marginLeft: offset }}>{state !== "native" && <Sprite rows={SPRITES[state]} />}</div>
    </div>
  );
}
