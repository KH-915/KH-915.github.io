import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { useMediaQuery } from "../hooks";
import { usePrefs } from "../providers/Preferences";

/** One camera, placed on a sphere around the subject. Angles in degrees, distance in metres. */
type Rig = { az: number; el: number; dist: number; fov: number };

const DEFAULT_RIGS: Rig[] = [
  { az: 0, el: 12, dist: 4.2, fov: 45 },
  { az: 120, el: 28, dist: 4.8, fov: 45 },
  { az: 240, el: 8, dist: 4.2, fov: 45 },
];

const ZOOM = { min: 0.6, max: 2.5 };
const RED = 0xef3b4a;
const INK = 0xf2f2f2;
const DIM = 0x777777;
/** Every camera looks at the middle of the body. The view cone is drawn halfway out to it. */
const TARGET = new THREE.Vector3(0, 0.95, 0);
/** Cameras are shot at 4:3, which is also the shape of the point-of-view inset. */
const CAM_ASPECT = 4 / 3;
/** Radius of the volume the overview camera keeps in frame (sliders can push cameras past it). */
const FIT_RADIUS = 5;

// A 17-joint standing pose, facing +z, y up, in metres.
const JOINTS = [
  [0, 1.68, 0], // 0 head
  [0, 1.5, 0], // 1 neck
  [0.2, 1.45, 0], // 2 shoulder L
  [-0.2, 1.45, 0], // 3 shoulder R
  [0.26, 1.17, 0], // 4 elbow L
  [-0.26, 1.17, 0], // 5 elbow R
  [0.28, 0.9, 0.04], // 6 wrist L
  [-0.28, 0.9, 0.04], // 7 wrist R
  [0, 0.98, 0], // 8 pelvis
  [0.1, 0.95, 0], // 9 hip L
  [-0.1, 0.95, 0], // 10 hip R
  [0.12, 0.52, 0.02], // 11 knee L
  [-0.12, 0.52, 0.02], // 12 knee R
  [0.12, 0.09, 0], // 13 ankle L
  [-0.12, 0.09, 0], // 14 ankle R
  [0.12, 0.03, 0.14], // 15 toe L
  [-0.12, 0.03, 0.14], // 16 toe R
].map(([x, y, z]) => new THREE.Vector3(x, y, z));

const BONES = [
  [0, 1], [1, 2], [1, 3], [2, 4], [4, 6], [3, 5], [5, 7], [1, 8],
  [8, 9], [8, 10], [9, 11], [11, 13], [13, 15], [10, 12], [12, 14], [14, 16],
];

function orbitPosition(az: number, el: number, dist: number, out: THREE.Vector3) {
  const cosEl = Math.cos(el);
  return out.set(
    TARGET.x + dist * Math.sin(az) * cosEl,
    TARGET.y + dist * Math.sin(el),
    TARGET.z + dist * Math.cos(az) * cosEl,
  );
}

interface Stage {
  /** Applies the camera settings and returns how many joints at least two cameras can see. */
  update: (rigs: Rig[], selected: number, rays: boolean) => number;
  /** Overview zoom: 1 frames the whole rig, larger moves closer. */
  setZoom: (zoom: number) => void;
  dispose: () => void;
}

function createStage(host: HTMLElement, pov: HTMLElement, animate: boolean, onSelect: (i: number) => void): Stage {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.domElement.className = "vaim-canvas";
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x141414);
  scene.add(new THREE.AmbientLight(0xffffff, 1.6));
  const sun = new THREE.DirectionalLight(0xffffff, 2);
  sun.position.set(3, 5, 4);
  scene.add(sun);

  // Floor grid with the X axis in red, as in a DCC viewport.
  const grid = new THREE.GridHelper(12, 24, 0x3a3a3a, 0x262626);
  scene.add(grid);
  const axisGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-6, 0.002, 0), new THREE.Vector3(6, 0.002, 0)]);
  const axis = new THREE.Line(axisGeo, new THREE.LineBasicMaterial({ color: RED }));
  scene.add(axis);

  // Skeleton: instanced bones and joints, so the whole figure costs two draw calls.
  const body = new THREE.Group();
  scene.add(body);
  const boneGeo = new THREE.CylinderGeometry(0.016, 0.016, 1, 6);
  const bones = new THREE.InstancedMesh(boneGeo, new THREE.MeshBasicMaterial({ color: INK }), BONES.length);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const mid = new THREE.Vector3();
  const dir = new THREE.Vector3();
  const one = new THREE.Vector3(1, 1, 1);
  BONES.forEach(([a, b], i) => {
    dir.subVectors(JOINTS[b], JOINTS[a]);
    const len = dir.length();
    q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    mid.addVectors(JOINTS[a], JOINTS[b]).multiplyScalar(0.5);
    bones.setMatrixAt(i, m.compose(mid, q, one.clone().set(1, len, 1)));
  });
  body.add(bones);

  const jointGeo = new THREE.SphereGeometry(0.034, 12, 8);
  const joints = new THREE.InstancedMesh(jointGeo, new THREE.MeshBasicMaterial({ color: 0xffffff }), JOINTS.length);
  JOINTS.forEach((p, i) => joints.setMatrixAt(i, m.makeTranslation(p.x, p.y, p.z)));
  joints.setColorAt(0, new THREE.Color(RED));
  body.add(joints);

  // Faceted head (same language as the hero sculpture) with a red nose marking the facing direction.
  const headGeo = new THREE.IcosahedronGeometry(0.115, 1);
  const headMat = new THREE.MeshStandardMaterial({ color: 0x2a2a2a, flatShading: true, roughness: 0.9 });
  const head = new THREE.Mesh(headGeo, headMat);
  head.position.copy(JOINTS[0]);
  const headEdgeGeo = new THREE.EdgesGeometry(headGeo);
  const headEdgeMat = new THREE.LineBasicMaterial({ color: INK });
  head.add(new THREE.LineSegments(headEdgeGeo, headEdgeMat));
  const noseGeo = new THREE.BoxGeometry(0.04, 0.04, 0.05);
  const noseMat = new THREE.MeshBasicMaterial({ color: RED });
  const nose = new THREE.Mesh(noseGeo, noseMat);
  nose.position.set(0, -0.005, 0.125);
  head.add(nose);
  body.add(head);

  // Cameras: a body mesh, the view cone and one ray per visible joint.
  const bodyGeo = new THREE.BoxGeometry(0.34, 0.22, 0.22);
  const lensGeo = new THREE.CylinderGeometry(0.07, 0.07, 0.16, 12);
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xb4b4b4, roughness: 0.7 });
  const bodyMatOn = new THREE.MeshStandardMaterial({ color: RED, roughness: 0.6 });
  const lensMat = new THREE.MeshStandardMaterial({ color: 0x2b2b2b, roughness: 0.5 });

  const helpers = new THREE.Group(); // view cones and rays; hidden in the point-of-view inset
  scene.add(helpers);

  // Generous invisible hit area so a camera is easy to click from far away.
  const hitGeo = new THREE.SphereGeometry(0.32, 8, 6);
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });

  const units = DEFAULT_RIGS.map((_, i) => {
    const group = new THREE.Group();
    group.userData.index = i;
    group.add(new THREE.Mesh(hitGeo, hitMat));
    const box = new THREE.Mesh(bodyGeo, bodyMat);
    const lens = new THREE.Mesh(lensGeo, lensMat);
    lens.rotation.x = Math.PI / 2;
    lens.position.z = 0.19;
    group.add(box, lens);
    scene.add(group);

    const coneGeo = new THREE.BufferGeometry();
    coneGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(16 * 3), 3));
    const coneMat = new THREE.LineBasicMaterial({ color: DIM });
    const cone = new THREE.LineSegments(coneGeo, coneMat);
    cone.frustumCulled = false;

    const rayGeo = new THREE.BufferGeometry();
    rayGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(JOINTS.length * 2 * 3), 3));
    const rayMat = new THREE.LineBasicMaterial({ color: DIM, transparent: true, opacity: 0.4 });
    const ray = new THREE.LineSegments(rayGeo, rayMat);
    ray.frustumCulled = false;

    helpers.add(cone, ray);
    return {
      group,
      box,
      cone,
      coneGeo,
      coneMat,
      ray,
      rayGeo,
      rayMat,
      cam: new THREE.PerspectiveCamera(45, CAM_ASPECT, 0.1, 40),
      pos: new THREE.Vector3(),
    };
  });

  // Overview camera, orbited by dragging.
  const main = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  const orbit = { yaw: 0.65, pitch: 0.42, dist: 14 };
  const placeMain = () => {
    orbitPosition(orbit.yaw, orbit.pitch, (fitDist / zoom) * introScale, main.position);
    main.lookAt(TARGET);
  };

  let fitDist = orbit.dist;
  let zoom = 1;
  let introScale = 1;
  let width = 1;
  let height = 1;
  let dirty = true;
  // On open the view starts close to the skeleton, turned 60° off, and eases out to rest; after that it is the user's.
  const REST_YAW = orbit.yaw;
  const INTRO_MS = 2200;
  const INTRO_SWING = Math.PI / 3;
  const INTRO_START_ZOOM = 0.3;
  let introStart = animate ? performance.now() : 0;
  let selected = 0;

  const resize = () => {
    width = host.clientWidth;
    height = host.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    main.aspect = width / height;
    const vHalf = THREE.MathUtils.degToRad(main.fov / 2);
    const half = Math.min(vHalf, Math.atan(Math.tan(vHalf) * main.aspect));
    fitDist = FIT_RADIUS / Math.sin(half);
    main.updateProjectionMatrix();
    placeMain();
    const w = Math.round(Math.min(width * 0.32, 200));
    const h = Math.round(w / CAM_ASPECT);
    Object.assign(pov.style, { width: `${w}px`, height: `${h}px` });
    dirty = true;
  };
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();

  let drag: { x: number; y: number } | null = null;
  let travel = 0;
  const canvas = renderer.domElement;
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const pickCamera = (e: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - box.left) / box.width) * 2 - 1, -((e.clientY - box.top) / box.height) * 2 + 1);
    raycaster.setFromCamera(ndc, main);
    const hit = raycaster.intersectObjects(units.map((u) => u.group), true)[0];
    return hit ? (hit.object.parent!.userData.index as number) : -1;
  };
  const onDown = (e: PointerEvent) => {
    drag = { x: e.clientX, y: e.clientY };
    travel = 0;
    if (introStart) {
      introStart = 0;
      introScale = 1;
      placeMain();
      dirty = true;
    }
    canvas.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    if (!drag) {
      canvas.style.cursor = pickCamera(e) >= 0 ? "pointer" : "";
      return;
    }
    travel += Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y);
    orbit.yaw -= (e.clientX - drag.x) * 0.008;
    orbit.pitch = THREE.MathUtils.clamp(orbit.pitch + (e.clientY - drag.y) * 0.006, 0.05, 1.4);
    drag = { x: e.clientX, y: e.clientY };
    placeMain();
    dirty = true;
  };
  const onUp = (e: PointerEvent) => {
    if (drag && travel < 5) {
      const hit = pickCamera(e);
      if (hit >= 0 && hit !== selected) onSelect(hit);
    }
    drag = null;
  };
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);

  const frustum = new THREE.Frustum();
  const proj = new THREE.Matrix4();
  const fwd = new THREE.Vector3();
  const right = new THREE.Vector3();
  const up = new THREE.Vector3();
  const corner = new THREE.Vector3();
  const UP = new THREE.Vector3(0, 1, 0);
  const rad = THREE.MathUtils.degToRad;
  const jointColor = new THREE.Color();

  const update: Stage["update"] = (rigs, sel, showRays) => {
    selected = sel;
    const seen = new Array<number>(JOINTS.length).fill(0);

    units.forEach((u, i) => {
      const r = rigs[i];
      orbitPosition(rad(r.az), rad(r.el), r.dist, u.pos);
      u.group.position.copy(u.pos);
      u.group.lookAt(TARGET);
      u.box.material = i === sel ? bodyMatOn : bodyMat;

      u.cam.fov = r.fov;
      u.cam.position.copy(u.pos);
      u.cam.lookAt(TARGET);
      u.cam.updateProjectionMatrix();
      u.cam.updateMatrixWorld();
      proj.multiplyMatrices(u.cam.projectionMatrix, u.cam.matrixWorldInverse);
      frustum.setFromProjectionMatrix(proj);

      // View cone out to the plane through the subject.
      fwd.subVectors(TARGET, u.pos);
      const depth = fwd.length() * 0.5;
      fwd.normalize();
      right.crossVectors(fwd, UP).normalize();
      up.crossVectors(right, fwd);
      const halfH = Math.tan(rad(r.fov / 2)) * depth;
      const halfW = halfH * CAM_ASPECT;
      const cone = u.coneGeo.getAttribute("position") as THREE.BufferAttribute;
      const pts: THREE.Vector3[] = [];
      for (const [sx, sy] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) {
        corner.copy(u.pos).addScaledVector(fwd, depth).addScaledVector(right, sx * halfW).addScaledVector(up, sy * halfH);
        pts.push(corner.clone());
      }
      let k = 0;
      for (let c = 0; c < 4; c++) {
        for (const p of [u.pos, pts[c]]) cone.setXYZ(k++, p.x, p.y, p.z);
      }
      for (let c = 0; c < 4; c++) {
        for (const p of [pts[c], pts[(c + 1) % 4]]) cone.setXYZ(k++, p.x, p.y, p.z);
      }
      cone.needsUpdate = true;

      const ray = u.rayGeo.getAttribute("position") as THREE.BufferAttribute;
      JOINTS.forEach((p, j) => {
        const visible = frustum.containsPoint(p);
        if (visible) seen[j]++;
        const end = visible && showRays ? p : u.pos;
        ray.setXYZ(j * 2, u.pos.x, u.pos.y, u.pos.z);
        ray.setXYZ(j * 2 + 1, end.x, end.y, end.z);
      });
      ray.needsUpdate = true;

      const color = i === sel ? RED : DIM;
      u.coneMat.color.setHex(color);
      u.rayMat.color.setHex(color);
      u.rayMat.opacity = i === sel ? 0.5 : 0.18;
    });

    let triangulated = 0;
    seen.forEach((n, j) => {
      if (n >= 2) triangulated++;
      joints.setColorAt(j, jointColor.setHex(n >= 2 ? RED : 0x5a5a5a));
    });
    joints.instanceColor!.needsUpdate = true;
    dirty = true;
    return triangulated;
  };

  const draw = () => {
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, width, height);
    renderer.render(scene, main);

    // Point-of-view inset: what the selected camera actually sees.
    const w = parseFloat(pov.style.width) || 0;
    const h = parseFloat(pov.style.height) || 0;
    const margin = 10;
    const x = width - w - margin;
    const y = margin;
    const u = units[selected];
    helpers.visible = false;
    u.group.visible = false;
    renderer.setScissorTest(true);
    renderer.setViewport(x, y, w, h);
    renderer.setScissor(x, y, w, h);
    renderer.render(scene, u.cam);
    renderer.setScissorTest(false);
    helpers.visible = true;
    u.group.visible = true;
  };

  // Redraw only when something changed; pause while off-screen.
  let visible = true;
  const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
  io.observe(host);
  let raf = 0;
  const tick = () => {
    raf = requestAnimationFrame(tick);
    if (!visible || (!dirty && !introStart)) return;
    if (introStart) {
      const k = Math.min((performance.now() - introStart) / INTRO_MS, 1);
      const eased = 1 - Math.pow(1 - k, 3);
      orbit.yaw = REST_YAW + INTRO_SWING * (1 - eased);
      introScale = INTRO_START_ZOOM + (1 - INTRO_START_ZOOM) * eased;
      if (k === 1) introStart = 0;
      placeMain();
    }
    dirty = false;
    draw();
  };
  tick();

  return {
    update,
    setZoom(z) {
      zoom = z;
      placeMain();
      dirty = true;
    },
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh || o instanceof THREE.LineSegments || o instanceof THREE.Line) {
          o.geometry.dispose();
        }
      });
      [hitMat, bodyMat, bodyMatOn, lensMat, headMat, headEdgeMat, noseMat, bones.material, joints.material].forEach((mat) =>
        (mat as THREE.Material).dispose(),
      );
      units.forEach((u) => {
        u.coneMat.dispose();
        u.rayMat.dispose();
      });
      bones.dispose();
      joints.dispose();
      renderer.dispose();
      host.removeChild(canvas);
    },
  };
}

/** Three cameras around a 3D skeleton. It spins in on open, then you drag to orbit. */
export default function VAimRig() {
  const { t } = usePrefs();
  const copy = t.vaim;
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const hostRef = useRef<HTMLDivElement>(null);
  const povRef = useRef<HTMLDivElement>(null);
  const stage = useRef<Stage | null>(null);
  const [selected, setSelected] = useState(0);
  const [zoom, setZoom] = useState(1);
  const latest = useRef({ selected, zoom });
  latest.current = { selected, zoom };

  useEffect(() => {
    const s = createStage(hostRef.current!, povRef.current!, !reducedMotion, setSelected);
    stage.current = s;
    s.update(DEFAULT_RIGS, latest.current.selected, true);
    s.setZoom(latest.current.zoom);
    return () => {
      s.dispose();
      stage.current = null;
    };
  }, [reducedMotion]);

  useEffect(() => {
    stage.current?.update(DEFAULT_RIGS, selected, true);
  }, [selected]);

  useEffect(() => {
    stage.current?.setZoom(zoom);
  }, [zoom]);

  return (
    <div className="vaim-stage">
      <div ref={hostRef} className="vaim-host" role="img" aria-label={copy.aria} />
      <div ref={povRef} className="vaim-pov" aria-hidden="true">
        <span className="mono">
          {copy.cam} {selected + 1}
        </span>
      </div>
      <p className="vaim-hint mono" aria-hidden="true">
        {copy.drag}
      </p>
      <label className="vaim-zoom mono">
        {copy.zoom}
        <input
          type="range"
          min={ZOOM.min}
          max={ZOOM.max}
          step={0.01}
          value={zoom}
          onChange={(e) => setZoom(Number(e.target.value))}
        />
      </label>
    </div>
  );
}
