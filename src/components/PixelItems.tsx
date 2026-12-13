import { useEffect, useRef } from "react";
import * as THREE from "three";
import { PALETTE, SPRITES } from "../data/pixelItems";
import { usePrefs } from "../providers/Preferences";

/** Per-face brightness, baked into vertex colours so no lights are needed. */
const SHADE = { front: 1, back: 0.78, right: 0.86, left: 0.74, top: 0.95, bottom: 0.62 };

type Face = { shade: number; corners: [number, number, number][] };

/** One extruded sprite: every opaque pixel becomes a 1 x 1 x 1 voxel, and only faces that touch air are emitted. */
function buildSprite(rows: string[], px: number): { geo: THREE.BufferGeometry; width: number } {
  const filled = (x: number, y: number) => x >= 0 && y >= 0 && x < 16 && y < 16 && rows[y][x] !== ".";
  const pos: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  const h = px / 2;
  const tint = new THREE.Color();

  // Bounds of the opaque pixels, so the sprite stands with its feet at y = 0 and its middle at x = 0.
  let minX = 16, maxX = -1, maxY = -1;
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      if (rows[y][x] === ".") continue;
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
    }
  }
  const midX = (minX + maxX) / 2;

  const quad = (cx: number, cy: number, hex: string, { shade, corners }: Face) => {
    tint.set(hex).multiplyScalar(shade);
    const base = pos.length / 3;
    for (const [dx, dy, dz] of corners) {
      pos.push(cx + dx * h, cy + dy * h, dz * h);
      col.push(tint.r, tint.g, tint.b);
    }
    idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  };

  const front: Face = { shade: SHADE.front, corners: [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]] };
  const back: Face = { shade: SHADE.back, corners: [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]] };
  const right: Face = { shade: SHADE.right, corners: [[1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1]] };
  const left: Face = { shade: SHADE.left, corners: [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]] };
  const top: Face = { shade: SHADE.top, corners: [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]] };
  const bottom: Face = { shade: SHADE.bottom, corners: [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]] };

  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      if (!filled(x, y)) continue;
      const hex = PALETTE[rows[y][x]];
      const cx = (x - midX) * px;
      const cy = (maxY - y) * px + h;
      quad(cx, cy, hex, front);
      quad(cx, cy, hex, back);
      if (!filled(x + 1, y)) quad(cx, cy, hex, right);
      if (!filled(x - 1, y)) quad(cx, cy, hex, left);
      if (!filled(x, y - 1)) quad(cx, cy, hex, top);
      if (!filled(x, y + 1)) quad(cx, cy, hex, bottom);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx);
  return { geo, width: (maxX - minX + 1) * px };
}

function shadowTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

const shuffle = <T,>(a: T[]) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/**
 * Small Minecraft-style items (16x16 sprites, one pixel thick) standing on the ground beside the ID photo, each with a contact shadow.
 * They face front and hold still until the intro's Continue is clicked (`html[data-intro="done"]`), then turn on the spot like the photo.
 * Mounted inside `.hero-banner`; it measures `.float-photo` there (the ground is the photo's own shadow line) and never takes pointer events.
 */
export default function PixelItems({ animate }: { animate: boolean }) {
  const { theme } = usePrefs();
  const hostRef = useRef<HTMLDivElement>(null);
  const themeRef = useRef(theme);
  themeRef.current = theme;

  useEffect(() => {
    const host = hostRef.current!;
    const photo = host.parentElement!.querySelector<HTMLElement>(".float-photo");
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(20, 1, 10, 4000);
    const DIST = 1400;
    const shadowTex = shadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(1, 1);
    const material = new THREE.MeshBasicMaterial({ vertexColors: true });

    const items = shuffle(Object.keys(SPRITES)).map((name) => ({
      geo: null as THREE.BufferGeometry | null,
      name,
      mesh: null as THREE.Mesh | null,
      shadow: new THREE.Mesh(shadowGeo, new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })),
      // Fixed random draws, so a resize re-lays the items out without re-rolling where they stand.
      along: Math.random(), // position inside the item's cell along the ground
      depth: Math.random(), // how far forward or back on the ground
      speed: 0.55 + Math.random() * 0.35, // rad/s
      x: 0,
      y: 0,
    }));

    let started = -1;
    const clock = new THREE.Clock();
    const visible = { v: true };

    const layout = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(h / 2 / DIST));
      camera.aspect = w / h;
      camera.position.set(0, 0, DIST);
      camera.updateProjectionMatrix();

      const narrow = window.matchMedia("(max-width: 767px)").matches; // same breakpoint as the stacked banner in styles.css
      const px = narrow ? 2.5 : 3; // CSS pixels per sprite pixel
      const hostBox = host.getBoundingClientRect();
      const pb = (photo ?? host).getBoundingClientRect();
      const cx = pb.left + pb.width / 2 - hostBox.left - w / 2;
      // The ground is the line the photo's shadow sits on (about 21px below the photo's frame).
      const ground = -(pb.bottom + 21 - hostBox.top - h / 2);
      const itemW = 16 * px;
      const n = items.length;

      // A patch of ground in and around the photo's shadow: across its width, a back row beside the photo and a front row
      // (lower on screen) under it, spread evenly either side of the photo's centre.
      const reach = narrow ? 150 : 140; // same either side, so the group is centred on the photo
      const x0 = Math.max(-w / 2 + itemW / 2 + 4, cx - reach);
      const x1 = Math.min(w / 2 - itemW / 2 - 4, cx + reach);
      const cell = (x1 - x0) / n;
      const underPhoto = pb.width / 2 + itemW / 2 + 4;

      items.forEach((it, i) => {
        it.x = x0 + (i + 0.15 + it.along * 0.7) * cell;
        // Under the photo only the front row fits (the item would otherwise cover the photo's lower edge).
        const front = Math.abs(it.x - cx) < underPhoto || i % 2 === 1;
        it.y = ground - (front ? 40 : 8) - it.depth * 14;
        const sprite = buildSprite(SPRITES[it.name], px);
        it.geo?.dispose();
        it.geo = sprite.geo;
        if (it.mesh) it.mesh.geometry = sprite.geo;
        else {
          it.mesh = new THREE.Mesh(sprite.geo, material);
          scene.add(it.mesh, it.shadow);
        }
        it.shadow.scale.set(sprite.width * 1.15, px * 3.2, 1);
        it.shadow.position.set(it.x, it.y, -2);
      });
      frame();
    };

    const frame = () => {
      const t = clock.getElapsedTime();
      if (animate && started < 0 && document.documentElement.dataset.intro === "done") started = t;
      const dark = themeRef.current === "dark";
      for (const it of items) {
        if (!it.mesh) continue;
        it.mesh.position.set(it.x, it.y, 0);
        // Front-facing until Continue is pressed; reduced motion keeps a slight static turn so the thickness shows.
        it.mesh.rotation.y = animate ? (started < 0 ? 0 : (t - started) * it.speed) : 0.5;
        const m = it.shadow.material as THREE.MeshBasicMaterial;
        m.color.setHex(dark ? 0xf2f2f2 : 0x171717); // same ink the photo's shadow uses
        m.opacity = dark ? 0.22 : 0.4;
      }
      renderer.render(scene, camera);
    };

    const ro = new ResizeObserver(layout);
    ro.observe(host);
    photo?.addEventListener("animationend", layout);
    const io = new IntersectionObserver(([e]) => (visible.v = e.isIntersecting));
    io.observe(host);

    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (visible.v) frame();
    };
    layout();
    if (animate) tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      photo?.removeEventListener("animationend", layout);
      for (const it of items) {
        it.geo?.dispose();
        (it.shadow.material as THREE.Material).dispose();
      }
      material.dispose();
      shadowGeo.dispose();
      shadowTex.dispose();
      renderer.dispose();
      host.removeChild(renderer.domElement);
    };
  }, [animate]);

  return <div ref={hostRef} className="pixel-items" aria-hidden="true" />;
}
