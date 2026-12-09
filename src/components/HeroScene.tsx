import { useEffect, useRef } from "react";
import * as THREE from "three";
import { usePrefs } from "../providers/Preferences";

const PALETTE = {
  light: { ink: 0x171717, surface: 0xe2e2e2 },
  dark: { ink: 0xf2f2f2, surface: 0x242424 },
};
const RED = 0xd92332;
/** Radius of a sphere that contains the sculpture, its ring and the orbiting pixel. */
const BOUNDING_RADIUS = 2.75;

/** Abstract faceted sculpture with an orbiting red "pixel". Pointer tilts it gently. */
export default function HeroScene({ animate }: { animate: boolean }) {
  const { theme } = usePrefs();
  const hostRef = useRef<HTMLDivElement>(null);
  const themeRef = useRef<(t: "light" | "dark") => void>(() => {});
  const currentTheme = useRef(theme);
  currentTheme.current = theme;

  useEffect(() => {
    const host = hostRef.current!;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.set(0, 0, 7);

    scene.add(new THREE.AmbientLight(0xffffff, 1.4));
    const sun = new THREE.DirectionalLight(0xffffff, 2.2);
    sun.position.set(3, 4, 5);
    scene.add(sun);

    const group = new THREE.Group();
    scene.add(group);

    const geo = new THREE.IcosahedronGeometry(1.5, 1);
    const solidMat = new THREE.MeshStandardMaterial({ flatShading: true, roughness: 0.85 });
    group.add(new THREE.Mesh(geo, solidMat));
    const edgeMat = new THREE.LineBasicMaterial();
    group.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat));

    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.25, 0.008, 8, 160), edgeMat);
    ring.rotation.x = Math.PI / 2.4;
    group.add(ring);

    const pixel = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.22, 0.22),
      new THREE.MeshStandardMaterial({ color: RED, roughness: 0.5 }),
    );
    scene.add(pixel);

    themeRef.current = (t) => {
      solidMat.color.setHex(PALETTE[t].surface);
      edgeMat.color.setHex(PALETTE[t].ink);
    };
    themeRef.current(currentTheme.current);

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = host;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // Pull the camera back until the whole model (ring and orbiting pixel included)
      // fits the narrower axis, so no canvas size can clip it.
      const vHalf = THREE.MathUtils.degToRad(camera.fov / 2);
      const half = Math.min(vHalf, Math.atan(Math.tan(vHalf) * camera.aspect));
      camera.position.z = BOUNDING_RADIUS / Math.sin(half);
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();

    const pointer = { x: 0, y: 0 };
    const onPointer = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    // Pause rendering while the hero is off-screen.
    let visible = true;
    const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    io.observe(host);

    const clock = new THREE.Clock();
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      const time = animate ? clock.getElapsedTime() : 0;
      group.rotation.y += ((time * 0.15 + pointer.x * 0.5) - group.rotation.y) * 0.05;
      group.rotation.x += ((pointer.y * 0.3 + 0.2) - group.rotation.x) * 0.05;
      const a = time * 0.6 + 0.8;
      pixel.position.set(Math.cos(a) * 2.25, Math.sin(a) * 0.55, Math.sin(a) * 1.2);
      pixel.rotation.set(time, time * 0.7, 0);
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onPointer);
      renderer.dispose();
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh || o instanceof THREE.LineSegments) {
          o.geometry.dispose();
          (o.material as THREE.Material).dispose();
        }
      });
      host.removeChild(renderer.domElement);
    };
  }, [animate]);

  useEffect(() => themeRef.current(theme), [theme]);

  return <div ref={hostRef} className="scene" />;
}
