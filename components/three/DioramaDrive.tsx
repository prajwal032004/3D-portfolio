"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, useAnimations, useGLTF } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { clone as cloneRig } from "three/examples/jsm/utils/SkeletonUtils.js";
import { brands } from "@/data/profile";
import type { CarId } from "@/data/cars";
import { Car, Fleet, LampGlow, type Parked } from "./Cars";
import { labelTexture } from "./GarageWall";
import { Stage, radialTexture } from "./Stage";
import type { Engine } from "@/lib/engine";

const { damp, clamp } = THREE.MathUtils;

// ── the lot ────────────────────────────────────────────────────────────────
const X = 56, Z = 34.5; // drivable half-size in metres
const SHOPS = [-50, -30, -10, 10, 30, 50];
/** Gates in driving order. The last one is the finish arch. */
export const GATES: [number, number][] = [[-14, 0], [16, 0], [45, -6], [35, -24], [8, -19], [-20, -27], [-46, -13], [-45, 15], [-14, 26], [15, 19], [42, 23], [30, 0], [-34, 0]];
const START = { x: -44, z: 0, h: 0 };
const CROSSINGS: [number, number, number, number][] = [[2, -6.2, 2, 6.2], [23, -14, 23, -35], [-6, -14, -6, -35], [-32, 14, -32, 35], [3, 14, 3, 35], [30, 14, 30, 35]];
const PEOPLE = ["m1", "f1", "m2", "f2", "m3", "f3"].map((n) => `/models/people/${n}.glb`);
const rnd = (s: number) => { const v = Math.sin(s * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

export type Ride = { id: CarId; name: string; color: string; push: number; top: number; grip: number; line: string };
export const RIDES: Ride[] = [
  { id: "gt500", name: "Shelby GT500", color: "#0a3cc0", push: 14, top: 25, grip: 6.2, line: "Quick and a little sideways" },
  { id: "m2", name: "BMW M2", color: "#1f6fd6", push: 13, top: 24, grip: 8, line: "Easy to place" },
  { id: "p930", name: "930 Turbo", color: "#9c1019", push: 13.5, top: 25, grip: 5, line: "Loves to drift" },
  { id: "p1", name: "McLaren P1", color: "#ff7a00", push: 17, top: 29, grip: 8.4, line: "The fast one" },
];
export type DriveInput = { up: boolean; down: boolean; left: boolean; right: boolean; boost: boolean; hand: boolean };
export type Phase = "setup" | "count" | "go";
export type Hud = { speed: RefObject<HTMLElement | null>; nitro: RefObject<HTMLElement | null>; time: RefObject<HTMLElement | null>; map: RefObject<HTMLCanvasElement | null> };
type Props = {
  input: RefObject<DriveInput>; phase: Phase; mode: "race" | "free"; ride: Ride; night: boolean; view: number; lite: boolean; hud: Hud; engine: RefObject<Engine | null>; reset: RefObject<boolean>;
  onGate: (n: number) => void; onFinish: (time: number, penalty: number) => void; onSay: (t: string) => void;
};

const LOOK = {
  dusk: { fog: "#d9828a", top: "#3a2a78", mid: "#a9508c", low: "#ffb27a", sun: "#ffc48a", sunI: 3.1, hemi: ["#ffc9a8", "#4a3550", 1.15] as const, city: "#6b3a78", ground: "#8a7f86" },
  night: { fog: "#1c164c", top: "#080620", mid: "#1a1450", low: "#4a2a86", sun: "#aebcff", sunI: 0.9, hemi: ["#8f9dff", "#1a1430", 0.75] as const, city: "#15103a", ground: "#5d5b72" },
};

const tint = (g: THREE.BufferGeometry, c: string) => {
  const k = new THREE.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3);
  g.setAttribute("color", new THREE.BufferAttribute(a, 3));
  return g;
};
const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

/** The whole floor, painted once: asphalt, bays, lanes, crossings, kerbs. */
function Ground({ color }: { color: string }) {
  const tex = useMemo(() => canvasTex(2048, 1380, (g) => {
    const k = 2048 / 136, px = (x: number) => (x + 68) * k, pz = (z: number) => (z + 46) * k;
    g.fillStyle = "#55535c"; g.fillRect(0, 0, 2048, 1380);
    for (let i = 0; i < 26000; i++) { const v = Math.random() > 0.5 ? 255 : 0; g.fillStyle = `rgba(${v},${v},${v},${Math.random() * 0.07})`; g.fillRect(Math.random() * 2048, Math.random() * 1380, 1.5 + Math.random() * 2, 1.5 + Math.random() * 2); }
    for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(20,16,26,${0.05 + Math.random() * 0.1})`; g.beginPath(); g.ellipse(Math.random() * 2048, Math.random() * 1380, 20 + Math.random() * 70, 8 + Math.random() * 30, Math.random() * 3, 0, 7); g.fill(); }
    // pavements in front of the showrooms
    g.fillStyle = "#8d8791"; g.fillRect(0, 0, 2048, pz(-36)); g.fillRect(0, pz(36), 2048, 1380);
    g.strokeStyle = "rgba(40,34,50,.35)"; g.lineWidth = 1.5;
    for (let x = 0; x < 2048; x += 30) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, pz(-36)); g.moveTo(x, pz(36)); g.lineTo(x, 1380); g.stroke(); }
    for (let x = 0; x < 2048; x += 52) for (const z of [-36, 36]) { g.fillStyle = (x / 52) % 2 ? "#e8e4da" : "#2d8a4a"; g.fillRect(x, pz(z) - 5, 52, 10); }
    // parking bays
    g.strokeStyle = "#f0ead8"; g.lineWidth = 2.6;
    for (const z of [-10, 10]) { for (let i = -10; i <= 10; i++) { const x = px(i * 3.4 - 1.7); g.beginPath(); g.moveTo(x, pz(z - 2.9)); g.lineTo(x, pz(z + 2.9)); g.stroke(); } }
    // lanes
    g.setLineDash([34, 26]); g.strokeStyle = "#ffc765"; g.lineWidth = 3.4;
    g.beginPath(); g.moveTo(px(-40), pz(0)); g.lineTo(px(40), pz(0)); g.stroke();
    g.beginPath(); g.roundRect(px(-46), pz(-24), 92 * k, 48 * k, 10 * k); g.stroke();
    g.setLineDash([]);
    // direction arrows
    g.fillStyle = "rgba(240,234,216,.85)";
    const arrow = (x: number, z: number, a: number) => { g.save(); g.translate(px(x), pz(z)); g.rotate(a); g.beginPath(); g.moveTo(30, 0); g.lineTo(6, -13); g.lineTo(6, -5); g.lineTo(-28, -5); g.lineTo(-28, 5); g.lineTo(6, 5); g.lineTo(6, 13); g.fill(); g.restore(); };
    arrow(-24, 2.6, 0); arrow(10, 2.6, 0); arrow(20, -28, Math.PI); arrow(-30, -22, Math.PI); arrow(-50, 4, Math.PI / 2); arrow(-28, 28, 0); arrow(26, 21, 0);
    // zebra crossings
    g.fillStyle = "#f0ead8";
    CROSSINGS.forEach(([x, a, , b]) => { const s = Math.sign(b - a); for (let z = a; s > 0 ? z < b : z > b; z += s * 1.5) g.fillRect(px(x - 1.6), pz(z), 3.2 * k, 0.75 * k); });
    // chequered start line
    for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? "#16131f" : "#f6f2e6"; g.fillRect(px(-34) + j * 10, pz(-6) + i * k, 10, k); }
  }), []);
  return <mesh rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[136, 91.6]} /><meshStandardMaterial map={tex} color={color} roughness={0.72} metalness={0.06} /></mesh>;
}

function Sky({ night }: { night: boolean }) {
  const L = night ? LOOK.night : LOOK.dusk;
  const tex = useMemo(() => canvasTex(512, 512, (g) => {
    const q = g.createLinearGradient(0, 0, 0, 512);
    q.addColorStop(0, L.top); q.addColorStop(0.3, L.mid); q.addColorStop(0.47, L.low); q.addColorStop(0.5, L.fog); q.addColorStop(1, L.fog);
    g.fillStyle = q; g.fillRect(0, 0, 512, 512);
    if (night) for (let i = 0; i < 130; i++) { g.fillStyle = `rgba(255,255,255,${0.2 + rnd(i) * 0.7})`; g.fillRect(rnd(i * 3) * 512, rnd(i * 7) * 190, 1, 1); }
  }), [L, night]);
  const disc = useMemo(() => radialTexture(night ? [[0, "#fff"], [0.2, "#eef1ff"], [0.23, "rgba(160,170,255,.35)"], [1, "rgba(160,170,255,0)"]] : [[0, "#fff6d8"], [0.2, "#ffe3a1"], [0.23, "rgba(255,200,130,.5)"], [0.55, "rgba(255,180,110,.16)"], [1, "rgba(255,170,100,0)"]]), [night]);
  const panes = useMemo(() => canvasTex(128, 256, (g) => {
    g.fillStyle = L.city; g.fillRect(0, 0, 128, 256);
    for (let x = 0; x < 9; x++) for (let y = 0; y < 22; y++) { const v = rnd(x * 31 + y * 7); if (v < (night ? 0.5 : 0.7)) continue; g.fillStyle = `rgba(255,${night ? 214 : 190},${night ? 150 : 130},${0.25 + rnd(x + y * 13) * (night ? 0.7 : 0.45)})`; g.fillRect(6 + x * 13.4, 8 + y * 11.2, 7, 5.4); }
  }), [L, night]);
  const city = useMemo(() => {
    const parts: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 90; i++) { const a = (i / 90) * Math.PI * 2, r = 112 + rnd(i) * 30, h = 9 + rnd(i * 5) ** 2 * 44; parts.push(new THREE.BoxGeometry(8 + rnd(i * 3) * 9, h, 8).rotateY(-a).translate(Math.cos(a) * r, h / 2 - 1, Math.sin(a) * r)); }
    return mergeGeometries(parts)!;
  }, []);
  return (
    <>
      <mesh renderOrder={-2}><sphereGeometry args={[190, 24, 24]} /><meshBasicMaterial map={tex} side={THREE.BackSide} fog={false} depthWrite={false} toneMapped={false} /></mesh>
      <sprite position={night ? [90, 78, -130] : [150, 27, -46]} scale={night ? 46 : 74} renderOrder={-1}><spriteMaterial map={disc} fog={false} transparent depthWrite={false} toneMapped={false} /></sprite>
      <mesh geometry={city}><meshBasicMaterial map={panes} fog={false} toneMapped={false} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.3}><circleGeometry args={[150, 48]} /><meshBasicMaterial color={night ? "#151136" : "#75496a"} fog={false} /></mesh>
    </>
  );
}

/** Twelve showrooms, six on each side, each with its brand's sign and colours. */
function Shops() {
  const glass = useMemo(() => canvasTex(512, 256, (g) => {
    const q = g.createLinearGradient(0, 0, 0, 256);
    q.addColorStop(0, "#fff1cf"); q.addColorStop(0.5, "#ffd596"); q.addColorStop(1, "#b9793f");
    g.fillStyle = q; g.fillRect(0, 0, 512, 256);
    g.fillStyle = "rgba(60,30,20,.35)"; g.fillRect(0, 196, 512, 60);
    g.fillStyle = "rgba(255,255,255,.8)"; for (let i = 0; i < 6; i++) g.fillRect(30 + i * 82, 16, 44, 7);
    g.fillStyle = "#15121f"; for (let i = 0; i <= 4; i++) g.fillRect(i * 126.5, 0, 7, 256); g.fillRect(0, 0, 512, 6); g.fillRect(0, 88, 512, 5);
    g.fillStyle = "rgba(255,255,255,.14)"; g.beginPath(); g.moveTo(60, 256); g.lineTo(190, 0); g.lineTo(250, 0); g.lineTo(120, 256); g.fill();
  }), []);
  const signs = useMemo(() => brands.map(labelTexture), []);
  const walls = useMemo(() => mergeGeometries(brands.flatMap((b, i) => {
    const x = SHOPS[i % 6], s = i < 6 ? -1 : 1, z = s * 46.2;
    return [tint(new THREE.BoxGeometry(19.4, 10.4, 5).translate(x, 5.2, z), b.bg === "#ffffff" ? "#dddddd" : b.bg), tint(new THREE.BoxGeometry(19.8, 0.5, 6.4).translate(x, 10.5, z - s * 0.5), "#17131f"), tint(new THREE.BoxGeometry(19.4, 0.3, 1.6).translate(x, 4.95, z - s * 3), "#1d1929")];
  }))!, []);
  return (
    <>
      <mesh geometry={walls} castShadow><meshStandardMaterial vertexColors roughness={0.6} /></mesh>
      {brands.map((b, i) => {
        const s = i < 6 ? -1 : 1;
        return (
          <group key={b.name} position={[SHOPS[i % 6], 0, s * 43.66]} rotation-y={s < 0 ? 0 : Math.PI}>
            <mesh position={[0, 2.5, 0]}><planeGeometry args={[18.2, 4.6]} /><meshBasicMaterial map={glass} toneMapped={false} /></mesh>
            <mesh position={[0, 7.6, 0]}><planeGeometry args={[9.6, 4.6]} /><meshBasicMaterial map={signs[i]} toneMapped={false} /></mesh>
            <mesh position={[0, 5.2, 0.95]}><boxGeometry args={[19.4, 0.09, 0.09]} /><meshBasicMaterial color={b.accent} toneMapped={false} /></mesh>
          </group>
        );
      })}
    </>
  );
}

const PALMS: [number, number, number][] = [...SHOPS.slice(0, 5).flatMap((x): [number, number, number][] => [[x + 10, -37.6, 1], [x + 10, 37.6, 1.1]]), [-61, -22, 1.2], [-62, 20, 1.1], [61, -24, 1.1], [62, 24, 1.2], [-63, -4, 1], [-61, 34, 1]];
const LAMPS: [number, number][] = [[-37.5, -10], [37.5, -10], [-37.5, 10], [37.5, 10]];
const CONES: [number, number][] = [[-38, 4.6], [-38, -4.6], [-30, 4.6], [-30, -4.6], [14, -15.5], [17, -16.5], [1, -24], [-1.4, -25.4], [8, 23.4], [10, 24.8], [22, 15.6], [24.4, 16.8], [50, -14], [51, -11.6], [-52, 2], [-52.6, -2], [48, 12], [49.4, 14.2]];

function Props3D({ night }: { night: boolean }) {
  const palm = useMemo(() => {
    const parts: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 6; i++) parts.push(tint(new THREE.CylinderGeometry(0.2 - i * 0.015, 0.23 - i * 0.015, 1.15, 7).translate(0.05 * i * i * 0.35, 0.55 + i * 1.1, 0).toNonIndexed(), i % 2 ? "#6d4c38" : "#5b3e2f"));
    for (let i = 0; i < 10; i++) {
      const g = new THREE.PlaneGeometry(3.3, 0.85, 6, 2).translate(1.65, 0, 0), p = g.attributes.position;
      for (let k = 0; k < p.count; k++) { const x = p.getX(k), y = p.getY(k), w = Math.sin(Math.min(1, x / 3.3 + 0.12) * Math.PI) ** 0.6; p.setXYZ(k, x, 0.75 * Math.sin(x * 0.85) - x * x * 0.17 - Math.abs(y) * 0.35, y * w); }
      g.rotateY((i / 10) * Math.PI * 2 + (i % 2) * 0.2).translate(0.45, 6.6 + (i % 2) * 0.16, 0);
      parts.push(tint(g.toNonIndexed(), i % 2 ? "#2c6b3d" : "#1f5532"));
    }
    parts.forEach((p) => p.deleteAttribute("uv"));
    const m = mergeGeometries(parts)!;
    m.computeVertexNormals();
    return m;
  }, []);
  const lamp = useMemo(() => mergeGeometries([new THREE.CylinderGeometry(0.09, 0.14, 7, 8).translate(0, 3.5, 0), new THREE.BoxGeometry(5, 0.1, 0.12).translate(0, 7, 0), new THREE.CylinderGeometry(0.5, 0.5, 0.5, 10).translate(0, 0.25, 0)])!, []);
  const pool = useMemo(() => radialTexture([[0, "rgba(255,205,140,.75)"], [0.45, "rgba(255,170,90,.22)"], [1, "rgba(0,0,0,0)"]]), []);
  const palms = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    const o = new THREE.Object3D();
    PALMS.forEach(([x, z, s], i) => { o.position.set(x, 0, z); o.rotation.y = rnd(i) * 6; o.scale.setScalar(s * 1.15); o.updateMatrix(); palms.current!.setMatrixAt(i, o.matrix); });
    palms.current!.instanceMatrix.needsUpdate = true;
    palms.current!.computeBoundingSphere();
  }, []);
  return (
    <>
      <instancedMesh ref={palms} args={[palm, undefined, PALMS.length]} castShadow><meshStandardMaterial vertexColors side={THREE.DoubleSide} roughness={0.8} /></instancedMesh>
      {LAMPS.map(([x, z]) => (
        <group key={`${x}${z}`} position={[x, 0, z]}>
          <mesh geometry={lamp} castShadow><meshStandardMaterial color="#2a2638" metalness={0.6} roughness={0.4} /></mesh>
          {[-2.4, 2.4].map((d) => <mesh key={d} position={[d, 6.92, 0]}><boxGeometry args={[0.8, 0.07, 0.34]} /><meshBasicMaterial color={night ? [4, 3, 1.8] : [1.6, 1.3, 1]} toneMapped={false} /></mesh>)}
          {night && <mesh rotation-x={-Math.PI / 2} position-y={0.02}><planeGeometry args={[26, 22]} /><meshBasicMaterial map={pool} transparent depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>}
        </group>
      ))}
      {([-58.4, 58.4] as const).map((x) => <mesh key={x} position={[x, 0.45, 0]} castShadow receiveShadow><boxGeometry args={[1.4, 0.9, 71]} /><meshStandardMaterial color={night ? "#1c5a35" : "#2f7a45"} roughness={1} /></mesh>)}
      <Transporter />
    </>
  );
}

function Transporter() {
  const geo = useMemo(() => {
    const box = (w: number, h: number, d: number, x: number, y: number, z: number, c: string) => tint(new THREE.BoxGeometry(w, h, d).translate(x, y, z), c);
    return mergeGeometries([
      box(2.2, 2.4, 2.3, 6.2, 1.5, 0, "#a8410f"), box(0.04, 0.9, 2, 7.32, 1.9, 0, "#07090d"), box(1.6, 0.3, 2.1, 6, 2.82, 0, "#a8410f"), box(10, 0.25, 2.4, 0, 0.9, 0, "#2a2740"), box(9, 0.15, 2.2, -0.5, 2.6, 0, "#2a2740"),
      ...[-4.6, -1, 2.6].flatMap((p) => [box(0.15, 1.7, 0.1, p, 1.75, 1.05, "#1a1730"), box(0.15, 1.7, 0.1, p, 1.75, -1.05, "#1a1730")]),
      ...[-4, -2.6, 1, 5.6, 6.8].map((p) => tint(new THREE.CylinderGeometry(0.45, 0.45, 2.5, 24).rotateX(Math.PI / 2).translate(p, 0.45, 0), "#0c0c0d")),
    ])!;
  }, []);
  return <mesh geometry={geo} position={[61.6, 0, 0]} rotation-y={Math.PI / 2} castShadow><meshStandardMaterial vertexColors roughness={0.5} metalness={0.2} /></mesh>;
}

// ── people ─────────────────────────────────────────────────────────────────
type Sim = { x: number; z: number; vx: number; vz: number; h: number; w: number; speed: number };
type Walker = { x: number; z: number; path: [number, number, number, number] | null; to: number; hit: number };

/** A scanned person who walks a crossing, stops for traffic and steps out of the way. Nobody is ever knocked down. */
function Person({ w, i, car }: { w: Walker; i: number; car: RefObject<Sim> }) {
  const { scene, animations } = useGLTF(PEOPLE[i % PEOPLE.length], false, true);
  const rig = useMemo(() => {
    const r = cloneRig(scene);
    r.traverse((o) => { o.frustumCulled = false; o.castShadow = i < 6; });
    return r;
  }, [scene, i]);
  const g = useRef<THREE.Group>(null);
  const { actions } = useAnimations(animations, g);
  const s = useRef({ face: w.path ? Math.atan2(w.path[2] - w.path[0], w.path[3] - w.path[1]) : i, v: 0, wait: rnd(i) * 3 });
  useEffect(() => {
    const a = actions.walk, b = actions.idle;
    if (!a || !b) return;
    a.play(); b.play();
    a.time = rnd(i) * 1.2; b.time = rnd(i * 3) * 2;
    a.setEffectiveWeight(0);
  }, [actions, i]);
  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05), c = car.current, q = s.current, me = g.current;
    if (!me) return;
    const dx = w.x - c.x, dz = w.z - c.z, d = Math.hypot(dx, dz), closing = -(dx * c.vx + dz * c.vz) / Math.max(d, 0.1) < -3;
    let tx = 0, tz = 0, want = 0;
    if (d < 9 && closing && c.speed > 3.5) {
      // step sideways, out of the car's line
      const side = Math.sign(dx * -c.vz + dz * c.vx) || 1, n = Math.hypot(c.vx, c.vz) || 1;
      tx = (-c.vz / n) * side; tz = (c.vx / n) * side; want = 3.3;
    } else if (d < 3.4) { tx = dx / d; tz = dz / d; want = 2; }
    else if (w.path) {
      const [ax, az, bx, bz] = w.path, gx = w.to ? bx : ax, gz = w.to ? bz : az, r = Math.hypot(gx - w.x, gz - w.z);
      if (q.wait > 0) q.wait -= dt;
      else if (r < 0.3) { w.to = w.to ? 0 : 1; q.wait = 1 + rnd(w.x + w.z + i) * 3.5; }
      else { tx = (gx - w.x) / r; tz = (gz - w.z) / r; want = 1.3; }
    }
    q.v = damp(q.v, want, 7, dt);
    if (want) {
      const f = Math.atan2(tx, tz);
      q.face += Math.atan2(Math.sin(f - q.face), Math.cos(f - q.face)) * (1 - Math.exp(-9 * dt));
      w.x += tx * q.v * dt; w.z += tz * q.v * dt;
    }
    if (d < 1.35) { w.x = c.x + (dx / Math.max(d, 0.01)) * 1.4; w.z = c.z + (dz / Math.max(d, 0.01)) * 1.4; if (c.speed > 2.5) w.hit = 1; }
    w.x = clamp(w.x, -X, X); w.z = clamp(w.z, -41, 41);
    me.position.set(w.x, 0, w.z);
    me.rotation.y = q.face;
    const k = Math.min(1, q.v / 0.9);
    actions.walk?.setEffectiveWeight(k).setEffectiveTimeScale(Math.max(0.6, q.v));
    actions.idle?.setEffectiveWeight(1 - k);
  });
  return <group ref={g}><primitive object={rig} /></group>;
}

// ── gates ──────────────────────────────────────────────────────────────────
function Gates({ next, show }: { next: RefObject<number>; show: boolean }) {
  const g = useRef<THREE.Group>(null);
  const post = useMemo(() => mergeGeometries([new THREE.CylinderGeometry(0.13, 0.13, 4, 10).translate(0, 2, -4.3), new THREE.CylinderGeometry(0.13, 0.13, 4, 10).translate(0, 2, 4.3), new THREE.BoxGeometry(0.26, 0.26, 8.86).translate(0, 4, 0)])!, []);
  const veil = useMemo(() => canvasTex(8, 128, (c) => { const q = c.createLinearGradient(0, 0, 0, 128); q.addColorStop(0, "rgba(255,255,255,.05)"); q.addColorStop(1, "rgba(255,255,255,.55)"); c.fillStyle = q; c.fillRect(0, 0, 8, 128); }), []);
  const face = useMemo(() => GATES.map(([x, z], i) => { const [px, pz] = i ? GATES[i - 1] : [START.x, START.z], [nx, nz] = GATES[(i + 1) % GATES.length]; return i === GATES.length - 1 ? Math.PI : Math.atan2(-((z - pz) / Math.hypot(x - px, z - pz) + (nz - z) / Math.hypot(nx - x, nz - z)), (x - px) / Math.hypot(x - px, z - pz) + (nx - x) / Math.hypot(nx - x, nz - z)); }), []);
  useFrame(({ clock }) => g.current?.children.forEach((c, i) => {
    const d = i - next.current;
    c.visible = show && d >= 0 && d < 3;
    const on = d === 0, m = (c.children[0] as THREE.Mesh).material as THREE.MeshBasicMaterial, v = (c.children[1] as THREE.Mesh).material as THREE.MeshBasicMaterial;
    const p = on ? 1 + Math.sin(clock.elapsedTime * 5) * 0.18 : 0.4;
    m.color.setRGB(3 * p, (on ? 1.25 : 0.7) * p, (on ? 0.25 : 1.6) * p);
    v.opacity = on ? 0.5 * p : 0.1;
  }));
  return <group ref={g}>{GATES.map(([x, z], i) => <group key={i} position={[x, 0, z]} rotation-y={face[i]}><mesh geometry={post}><meshBasicMaterial toneMapped={false} /></mesh><mesh position-y={2} rotation-y={Math.PI / 2}><planeGeometry args={[8.4, 4]} /><meshBasicMaterial map={veil} color="#ff9a3d" transparent side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></mesh></group>)}</group>;
}

// ── crashes ────────────────────────────────────────────────────────────────
// Every car is three circles along its length. Hits exchange momentum and spin, so a parked car gets shoved,
// turns, rocks on its springs and can roll into its neighbour.
type Body = { car: Parked; home: [number, number, number]; x: number; z: number; h: number; vx: number; vz: number; w: number; roll: number; rollV: number; pitch: number; pitchV: number; awake: boolean };
type Mover = { x: number; z: number; h: number; vx: number; vz: number; w: number };
const RING = [-1.4, 0, 1.4], R = 0.98, INERTIA = 2.1;
const makeBodies = (cars: Parked[]): Body[] => cars.map((car) => ({ car, home: [car.position[0], car.position[2], car.rotation], x: car.position[0], z: car.position[2], h: car.rotation, vx: 0, vz: 0, w: 0, roll: 0, rollV: 0, pitch: 0, pitchV: 0, awake: false }));

/** Separates two cars and swaps momentum between them. Returns how hard they met, in m/s. */
function collide(a: Mover, b: Mover, at: { x: number; z: number }) {
  if ((a.x - b.x) ** 2 + (a.z - b.z) ** 2 > 25) return 0;
  let deep = 0, nx = 0, nz = 0, px = 0, pz = 0;
  for (const i of RING) for (const k of RING) {
    const ax = a.x + Math.cos(a.h) * i, az = a.z - Math.sin(a.h) * i, bx = b.x + Math.cos(b.h) * k, bz = b.z - Math.sin(b.h) * k;
    const dx = bx - ax, dz = bz - az, d = Math.hypot(dx, dz), o = 2 * R - d;
    if (o > deep && d > 0.001) { deep = o; nx = dx / d; nz = dz / d; px = (ax + bx) / 2; pz = (az + bz) / 2; }
  }
  if (!deep) return 0;
  a.x -= nx * deep * 0.5; a.z -= nz * deep * 0.5; b.x += nx * deep * 0.5; b.z += nz * deep * 0.5;
  const rax = px - a.x, raz = pz - a.z, rbx = px - b.x, rbz = pz - b.z;
  // heading turns anticlockwise seen from above, so a point moves by w * (z, -x)
  const vx = b.vx + b.w * rbz - a.vx - a.w * raz, vz = b.vz - b.w * rbx - a.vz + a.w * rax, into = vx * nx + vz * nz;
  if (into >= 0) return 0;
  const ca = raz * nx - rax * nz, cb = rbz * nx - rbx * nz;
  const j = (-1.28 * into) / (2 + (ca * ca + cb * cb) / INERTIA);
  // bodywork drags along bodywork
  const tx = -nz, tz = nx, slip = vx * tx + vz * tz, f = clamp(-slip / 2.6, -j * 0.35, j * 0.35);
  const jx = nx * j + tx * f, jz = nz * j + tz * f;
  a.vx -= jx; a.vz -= jz; a.w = clamp(a.w - (raz * jx - rax * jz) / INERTIA, -5, 5);
  b.vx += jx; b.vz += jz; b.w = clamp(b.w + (rbz * jx - rbx * jz) / INERTIA, -5, 5);
  at.x = px; at.z = pz;
  return -into;
}

// ── the car and the rules ──────────────────────────────────────────────────
const SKIDS = 260, PUFFS = 36, SPARKS = 40;

function Player({ input, phase, mode, ride, night, view, lite, hud, engine, reset, onGate, onFinish, onSay, sim, walkers, next, parked }: Props & { sim: RefObject<Sim>; walkers: Walker[]; next: RefObject<number>; parked: Parked[] }) {
  const car = useRef<THREE.Group>(null), body = useRef<THREE.Group>(null), guide = useRef<THREE.Group>(null), sun = useRef<THREE.DirectionalLight>(null);
  const skid = useRef<THREE.InstancedMesh>(null), puff = useRef<THREE.InstancedMesh>(null), cone = useRef<THREE.InstancedMesh>(null);
  const wheel = useRef(0), steer = useRef(0);
  const { camera } = useThree();
  const s = useRef({ time: 0, pen: 0, nitro: 1, roll: 0, pitch: 0, skidAt: 0, skidN: 0, puffN: 0, puffT: 0, bump: 0, map: 0, done: false, stuck: 0, shake: 0, crash: 0, sparkN: 0 });
  const v3 = useMemo(() => ({ cam: new THREE.Vector3(0, 16, 40), at: new THREE.Vector3(), t: new THREE.Vector3(), l: new THREE.Vector3(), o: new THREE.Object3D() }), []);
  const cones = useMemo(() => CONES.map(([x, z]) => ({ x, z, y: 0, vx: 0, vy: 0, vz: 0, r: 0, vr: 0, a: rnd(x) * 6 })), []);
  const sparks = useMemo(() => Array.from({ length: SPARKS }, () => ({ x: 0, y: -9, z: 0, vx: 0, vy: 0, vz: 0, age: 9 })), []);
  const spark = useRef<THREE.InstancedMesh>(null);
  const bodies = useMemo(() => makeBodies(parked), [parked]);
  const puffs = useMemo(() => Array.from({ length: PUFFS }, () => ({ x: 0, y: -9, z: 0, age: 9 })), []);
  const blocks = useMemo(() => LAMPS.map(([x, z]) => ({ x, z, r: 1.5 })), []);
  const beam = useMemo(() => radialTexture([[0, "rgba(255,240,210,.8)"], [0.4, "rgba(255,226,180,.26)"], [1, "rgba(0,0,0,0)"]]), []);
  const shade = useMemo(() => radialTexture([[0, "rgba(8,4,20,.9)"], [0.6, "rgba(8,4,20,.7)"], [1, "rgba(0,0,0,0)"]]), []);
  const smoke = useMemo(() => radialTexture([[0, "rgba(255,255,255,.6)"], [0.5, "rgba(255,255,255,.22)"], [1, "rgba(255,255,255,0)"]]), []);

  useEffect(() => { // a fresh grid every time a run starts or the driver goes back to the menu
    Object.assign(sim.current, { ...START, vx: 0, vz: 0, w: 0, speed: 0 });
    bodies.forEach((b) => { const [x, z, h] = b.home; Object.assign(b, { x, z, h, vx: 0, vz: 0, w: 0, roll: 0, rollV: 0, pitch: 0, pitchV: 0, awake: b.car.live ?? false }); });
    Object.assign(s.current, { time: 0, pen: 0, nitro: 1, done: false });
    next.current = 0;
    cones.forEach((c, i) => Object.assign(c, { x: CONES[i][0], z: CONES[i][1], y: 0, vx: 0, vy: 0, vz: 0, r: 0, vr: 0 }));
  }, [phase === "count", phase === "setup", sim, next, cones, bodies]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { const o = v3.o; o.scale.setScalar(0); o.updateMatrix(); for (let i = 0; i < SKIDS; i++) skid.current!.setMatrixAt(i, o.matrix); o.scale.setScalar(1); }, [v3]);

  useFrame(({ clock }, raw) => {
    const dt = Math.min(raw, 0.04), c = sim.current, q = s.current, live = phase === "go" && !q.done, demo = phase === "setup", k = input.current;
    const [gx, gz] = GATES[next.current];
    let up = live && k.up, down = live && k.down, left = live && k.left, right = live && k.right, boost = live && k.boost && q.nitro > 0.02;
    const hand = live && k.hand;
    let ax = (left ? 1 : 0) - (right ? 1 : 0);
    if (live && reset.current) { // back to the last gate
      reset.current = false;
      const n = next.current, [x, z] = n && mode === "race" ? GATES[n - 1] : [START.x, START.z];
      Object.assign(c, { x, z, vx: 0, vz: 0, w: 0, h: n ? Math.atan2(-(gz - z), gx - x) : 0 });
    }
    if (demo) { // the car shows the course while the menu is open
      const e = Math.atan2(-(gz - c.z), gx - c.x) - c.h, a = Math.atan2(Math.sin(e), Math.cos(e));
      ax = clamp(a * 2.2, -1, 1);
      up = c.speed < (Math.abs(a) > 0.6 ? 7 : 13); down = c.speed > 9 && Math.abs(a) > 0.9; boost = false;
    }

    // motion, split into "along the car" and "across the car"
    let fx = Math.cos(c.h), fz = -Math.sin(c.h), f = c.vx * fx + c.vz * fz, lat = c.vx * -fz + c.vz * fx;
    const f0 = f;
    if (up) f += (boost ? ride.push * 1.75 : ride.push) * dt * (1 - Math.max(0, f) / (boost ? ride.top * 1.4 : ride.top));
    if (down) f -= (f > 0 ? 26 : 9) * dt * (f < -7 ? 0 : 1);
    if (!up && !down) f *= Math.exp(-(phase === "count" ? 6 : 0.55) * dt);
    if (hand) f *= Math.exp(-0.9 * dt);
    f *= Math.exp(-0.06 * dt);
    if (live) q.nitro = clamp(q.nitro + (boost && up ? -0.34 : 0.075 + Math.min(0.2, Math.abs(lat) * 0.03)) * dt, 0, 1);
    steer.current = damp(steer.current, ax * (0.56 - Math.min(0.3, Math.abs(f) * 0.0135)), ax ? 7 : 11, dt);
    const turn = clamp((f / 2.75) * Math.tan(steer.current) * (hand ? 1.5 : 1), -2.7, 2.7);
    const grip = hand ? 1.3 : ride.grip - Math.min(2.6, Math.abs(f) * 0.06) - (boost ? 1 : 0);
    const was = Math.abs(lat);
    lat *= Math.exp(-grip * dt);
    f += (was - Math.abs(lat)) * 0.35 * Math.sign(f || 1); // a drift keeps most of its speed
    c.w = damp(c.w, 0, 3.2, dt); // spin left over from a crash
    c.h += (turn + c.w) * dt;
    const rx = -fz, rz = fx;
    c.vx = fx * f + rx * lat; c.vz = fz * f + rz * lat;
    c.x += c.vx * dt; c.z += c.vz * dt;
    c.speed = Math.hypot(c.vx, c.vz);
    fx = Math.cos(c.h); fz = -Math.sin(c.h);

    // walls, parked cars, lamp posts
    const hit = (nx: number, nz: number) => {
      const into = c.vx * nx + c.vz * nz;
      if (into < 0) {
        c.vx -= nx * into * 1.35; c.vz -= nz * into * 1.35;
        if (into < -5 && clock.elapsedTime > q.bump) { q.bump = clock.elapsedTime + 0.4; q.shake = Math.min(0.5, -into * 0.03); engine.current?.thud(-into / 20); }
      }
    };
    if (c.x > X) { c.x = X; hit(-1, 0); } if (c.x < -X) { c.x = -X; hit(1, 0); }
    if (c.z > Z) { c.z = Z; hit(0, -1); } if (c.z < -Z) { c.z = -Z; hit(0, 1); }
    for (const b of blocks) for (const o of [1.15, -1.05]) {
      const dx = c.x + fx * o - b.x, dz = c.z + fz * o - b.z, d = Math.hypot(dx, dz), r = b.r - 0.15;
      if (d < r && d > 0.001) { const nx = dx / d, nz = dz / d; c.x += nx * (r - d); c.z += nz * (r - d); hit(nx, nz); }
    }
    // parked cars take the hit and carry it on
    const struck = { x: 0, z: 0 };
    const shove = (b: Body, k: number) => {
      b.awake = true;
      const side = (b.vx * Math.sin(b.h) + b.vz * Math.cos(b.h)), along = b.vx * Math.cos(b.h) - b.vz * Math.sin(b.h);
      b.rollV += clamp(side * 0.35, -2.2, 2.2); b.pitchV += clamp(along * 0.16, -1.2, 1.2);
      if (k > 2) for (let i = 0; i < Math.min(16, k * 1.6); i++) Object.assign(sparks[(q.sparkN = (q.sparkN + 1) % SPARKS)], { x: struck.x, z: struck.z, y: 0.35 + Math.random() * 0.3, vx: (Math.random() - 0.5) * k, vz: (Math.random() - 0.5) * k, vy: 1 + Math.random() * 3.4, age: 0 });
    };
    for (const b of bodies) {
      const k = collide(c, b, struck);
      if (k > 0.4) {
        shove(b, k);
        if (!demo && clock.elapsedTime > q.crash) { q.crash = clock.elapsedTime + 0.16; q.shake = Math.min(0.6, k * 0.04); engine.current?.crash(k / 13); }
      }
    }
    for (const b of bodies) {
      if (!b.awake) continue;
      for (const o of bodies) if (o !== b) { const k = collide(b, o, struck); if (k > 0.4) { shove(o, k); if (!demo) engine.current?.crash(k / 22); } }
      // tyres: rolls a little lengthways with the handbrake on, scrubs hard sideways
      const hx = Math.cos(b.h), hz = -Math.sin(b.h);
      let al = b.vx * hx + b.vz * hz, si = b.vx * -hz + b.vz * hx;
      const slow = (v: number, g: number) => Math.sign(v) * Math.max(0, Math.abs(v) - g * dt);
      al = slow(al, 5.5); si = slow(si, 8.5); b.w = slow(b.w, 5.5);
      b.vx = hx * al - hz * si; b.vz = hz * al + hx * si;
      b.x += b.vx * dt; b.z += b.vz * dt; b.h += b.w * dt;
      const edge = Math.abs(b.home[1]) > 36 ? 41 : Z + 0.6;
      if (Math.abs(b.x) > X + 0.6) { b.x = Math.sign(b.x) * (X + 0.6); b.vx *= -0.25; }
      if (Math.abs(b.z) > edge) { b.z = Math.sign(b.z) * edge; b.vz *= -0.25; }
      for (const l of blocks) { const dx = b.x - l.x, dz = b.z - l.z, d = Math.hypot(dx, dz); if (d < 1.7 && d > 0.01) { b.x = l.x + (dx / d) * 1.7; b.z = l.z + (dz / d) * 1.7; b.vx *= 0.5; b.vz *= 0.5; } }
      // rocks on its springs
      b.rollV += (-95 * b.roll - 7 * b.rollV) * dt; b.roll = clamp(b.roll + b.rollV * dt, -0.16, 0.16);
      b.pitchV += (-120 * b.pitch - 8 * b.pitchV) * dt; b.pitch = clamp(b.pitch + b.pitchV * dt, -0.08, 0.08);
      b.car.position[0] = b.x; b.car.position[2] = b.z; b.car.rotation = b.h; b.car.tilt = [b.roll, b.pitch]; b.car.live = true;
      if (Math.abs(al) + Math.abs(si) + Math.abs(b.w) + Math.abs(b.rollV) + Math.abs(b.roll) * 20 < 0.02) { b.awake = false; b.roll = b.pitch = 0; }
      if (c.speed > 0 && Math.abs(si) > 1.5 && Math.random() < dt * 22) Object.assign(puffs[q.puffN++ % PUFFS], { x: b.x - hx * 1.3, z: b.z - hz * 1.3, y: 0.25, age: 0.2 });
    }
    sparks.forEach((p, i) => {
      p.age += dt; p.x += p.vx * dt; p.z += p.vz * dt; p.y += p.vy * dt; p.vy -= 12 * dt;
      if (p.y < 0.02 && p.age < 1) { p.y = 0.02; p.vy *= -0.4; }
      v3.o.position.set(p.x, p.y, p.z); v3.o.rotation.set(0, Math.atan2(-p.vz, p.vx), Math.atan2(p.vy, Math.hypot(p.vx, p.vz))); v3.o.scale.setScalar(p.age < 0.55 ? 1 - p.age : 0); v3.o.updateMatrix(); v3.o.scale.setScalar(1);
      spark.current!.setMatrixAt(i, v3.o.matrix);
    });
    spark.current!.instanceMatrix.needsUpdate = true;
    if (demo) { q.stuck = c.speed < 1 ? q.stuck + dt : 0; if (q.stuck > 2.5) { q.stuck = 0; Object.assign(c, { x: gx, z: gz }); } }

    // cones fly, people get out of the way
    cones.forEach((o, i) => {
      const dx = o.x - c.x, dz = o.z - c.z, along = dx * fx + dz * fz, across = dx * -fz + dz * fx;
      if (o.y < 0.6 && Math.abs(along) < 2.5 && Math.abs(across) < 1.15 && c.speed > 1) { o.vx = c.vx * 1.15 + dx; o.vz = c.vz * 1.15 + dz; o.vy = 2 + c.speed * 0.16; o.vr = 7; if (live) engine.current?.thud(0.15); }
      if (o.vx || o.vy || o.vz) {
        o.x += o.vx * dt; o.z += o.vz * dt; o.y += o.vy * dt; o.vy -= 14 * dt; o.r += o.vr * dt;
        if (o.y < 0) { o.y = 0; o.vy = Math.abs(o.vy) > 1.4 ? -o.vy * 0.35 : 0; o.vx *= 0.6; o.vz *= 0.6; o.vr *= 0.5; if (Math.hypot(o.vx, o.vz) < 0.3) { o.vx = o.vz = o.vy = 0; o.r = o.r > 0.7 ? Math.PI / 2 : 0; } }
      }
      v3.o.position.set(o.x, o.y + (o.r ? 0.16 : 0), o.z); v3.o.rotation.set(o.r, o.a, 0); v3.o.updateMatrix();
      cone.current!.setMatrixAt(i, v3.o.matrix);
    });
    cone.current!.instanceMatrix.needsUpdate = true;
    for (const w of walkers) if (w.hit) {
      w.hit = 0;
      if (live && clock.elapsedTime > q.bump) { q.bump = clock.elapsedTime + 1.5; c.vx *= 0.3; c.vz *= 0.3; if (mode === "race") { q.pen += 3; onSay("Give way to people: +3 seconds"); } else onSay("Easy, people are walking"); }
    }

    // gates and clock
    if (live && mode === "race") q.time += dt;
    if ((demo || (live && mode === "race")) && Math.hypot(c.x - gx, c.z - gz) < (demo ? 5.5 : 4.7)) {
      const last = next.current === GATES.length - 1;
      if (live) engine.current?.chime(last);
      if (last && live) { q.done = true; onFinish(q.time + q.pen, q.pen); }
      next.current = (next.current + 1) % GATES.length;
      if (live) { q.nitro = Math.min(1, q.nitro + 0.22); onGate(last ? GATES.length : next.current); }
    }

    // looks
    const slide = Math.abs(lat), drift = (slide > 2.6 || (hand && c.speed > 4)) && c.speed > 4;
    wheel.current = hand ? 0 : f / 0.33;
    car.current!.position.set(c.x, 0, c.z);
    car.current!.rotation.y = c.h;
    q.roll = damp(q.roll, clamp(turn * f * 0.0034, -0.07, 0.07), 7, dt);
    q.pitch = damp(q.pitch, clamp((f - f0) / dt, -22, 18) * 0.0014, 7, dt);
    body.current!.rotation.set(q.roll, 0, q.pitch);
    body.current!.position.y = Math.sin(clock.elapsedTime * 31) * 0.0025 * Math.min(1, c.speed / 9);
    if (drift && (q.skidAt += c.speed * dt) > 0.3) {
      v3.o.scale.set((q.skidAt / 0.6) * 1.0, 1, 1);
      q.skidAt = 0;
      for (const o of [-0.74, 0.74]) {
        v3.o.position.set(c.x - fx * 1.3 - fz * o, 0.014, c.z - fz * 1.3 + fx * o); v3.o.rotation.set(-Math.PI / 2, 0, Math.atan2(-c.vz, c.vx)); v3.o.updateMatrix();
        skid.current!.setMatrixAt(q.skidN++ % SKIDS, v3.o.matrix);
      }
      v3.o.scale.setScalar(1);
      skid.current!.instanceMatrix.needsUpdate = true;
    }
    if (drift && (q.puffT += dt) > 0.035) { q.puffT = 0; const o = q.puffN % 2 ? 0.8 : -0.8; Object.assign(puffs[q.puffN++ % PUFFS], { x: c.x - fx * 1.5 - fz * o, z: c.z - fz * 1.5 + fx * o, y: 0.3, age: 0 }); }
    puffs.forEach((p, i) => {
      p.age += dt; p.y += dt * 0.9;
      v3.o.position.set(p.x, p.y, p.z); v3.o.quaternion.copy(camera.quaternion); v3.o.scale.setScalar(p.age < 1.1 ? (0.5 + p.age * 2.6) * Math.min(1, (1.1 - p.age) * 3) : 0); v3.o.updateMatrix(); v3.o.scale.setScalar(1);
      puff.current!.setMatrixAt(i, v3.o.matrix);
    });
    puff.current!.instanceMatrix.needsUpdate = true;
    if (guide.current) { guide.current.visible = live && mode === "race"; guide.current.position.set(c.x, 2.5 + Math.sin(clock.elapsedTime * 4) * 0.08, c.z); guide.current.rotation.y = Math.atan2(-(gz - c.z), gx - c.x); }
    if (sun.current) { sun.current.position.set(c.x + 34, 22, c.z - 14); sun.current.target.position.set(c.x, 0, c.z); sun.current.target.updateMatrixWorld(); }
    engine.current?.update(dt, f, phase === "count" ? k.up : up, boost && up, drift ? Math.min(1, slide / 7 + 0.25) : 0, ride.top, phase === "count");

    // camera
    const pc = camera as THREE.PerspectiveCamera;
    let fov = 50;
    if (demo) {
      const a = clock.elapsedTime * 0.13;
      v3.t.set(c.x + Math.cos(a) * 11, 3.6 + Math.sin(a * 0.7) * 1.4, c.z + Math.sin(a) * 11);
      v3.l.set(c.x + fx * 1, 0.7, c.z + fz * 1);
    } else if (view === 2) { v3.t.set(c.x + fx * 0.75, 1.28, c.z + fz * 0.75); v3.l.set(c.x + fx * 12, 0.9, c.z + fz * 12); fov = 64; }
    else {
      const far = view === 1, b = (far ? 11.5 : 6.6) + c.speed * (far ? 0.08 : 0.035);
      // look along the way the car is travelling, so a drift swings into view
      const mx = f > 3 ? fx * 0.6 + (c.vx / c.speed) * 0.4 : fx, mz = f > 3 ? fz * 0.6 + (c.vz / c.speed) * 0.4 : fz;
      v3.t.set(c.x - mx * b, far ? 5.4 : 2.35, c.z - mz * b);
      v3.l.set(c.x + mx * 4, 0.95, c.z + mz * 4);
      fov = 52 + c.speed * 0.42 + (boost && up ? 7 : 0);
    }
    const snap = view === 2 && !demo;
    v3.cam.lerp(v3.t, snap ? 1 : 1 - Math.exp(-(demo ? 1.6 : 7.5) * dt));
    v3.at.lerp(v3.l, snap ? 1 : 1 - Math.exp(-(demo ? 4 : 11) * dt));
    q.shake = damp(q.shake, 0, 8, dt);
    camera.position.copy(v3.cam);
    if (q.shake > 0.005) camera.position.y += Math.sin(clock.elapsedTime * 70) * q.shake * 0.3;
    camera.position.x = clamp(camera.position.x, -64, 64); camera.position.z = clamp(camera.position.z, -41, 41);
    camera.lookAt(v3.at);
    if (Math.abs(pc.fov - fov) > 0.05) { pc.fov = damp(pc.fov, fov, 5, dt); pc.updateProjectionMatrix(); }

    // read-outs, written straight to the page
    if (hud.speed.current) hud.speed.current.textContent = String(Math.round(Math.abs(f) * 6.2));
    if (hud.nitro.current) hud.nitro.current.style.transform = `scaleX(${q.nitro.toFixed(3)})`;
    if (hud.time.current && !q.done) hud.time.current.textContent = (q.time + q.pen).toFixed(1);
    if (hud.map.current && (q.map += dt) > 0.05) {
      q.map = 0;
      const m = hud.map.current, g = m.getContext("2d")!, S = m.width / 124, p = (x: number, z: number): [number, number] => [(x + 62) * S, (z + 41) * S];
      g.clearRect(0, 0, m.width, m.height);
      g.fillStyle = "rgba(188,182,230,.28)"; g.fillRect(...p(-34, -12.6), 68 * S, 5.2 * S); g.fillRect(...p(-34, 7.4), 68 * S, 5.2 * S);
      g.strokeStyle = "rgba(188,182,230,.5)"; g.lineWidth = 2; g.strokeRect(...p(-X, -Z), X * 2 * S, Z * 2 * S);
      if (mode === "race") GATES.forEach(([x, z], i) => { if (i < next.current) return; g.fillStyle = i === next.current ? "#ff9a3d" : "rgba(255,154,61,.35)"; g.beginPath(); g.arc(...p(x, z), i === next.current ? 12 : 6, 0, 7); g.fill(); });
      g.fillStyle = "#6fe0a0"; walkers.forEach((w) => { g.beginPath(); g.arc(...p(w.x, w.z), 4.5, 0, 7); g.fill(); });
      g.save(); g.translate(...p(c.x, c.z)); g.rotate(-c.h); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(18, 0); g.lineTo(-11, -11); g.lineTo(-5.5, 0); g.lineTo(-11, 11); g.fill(); g.restore();
    }
  });

  const L = night ? LOOK.night : LOOK.dusk;
  return (
    <>
      <directionalLight ref={sun} intensity={L.sunI} color={L.sun} castShadow={!lite} shadow-mapSize={[1024, 1024]} shadow-bias={-0.0006} shadow-normalBias={0.04}>
        <orthographicCamera attach="shadow-camera" args={[-15, 15, 15, -15, 1, 80]} />
      </directionalLight>
      <group ref={car}>
        <group ref={body}>
          <Suspense fallback={<Car id={ride.id} lo color={ride.color} />}><Car key={ride.id} id={ride.id} color={ride.color} lights wheelSpeed={wheel} steer={steer} /></Suspense>
          {!lite && <Suspense fallback={null}><Car key={`s${ride.id}`} id={ride.id} lo ghost color="#000" /></Suspense>}
          {ride.id === "gt500" && <LampGlow on />}
        </group>
        <mesh rotation-x={-Math.PI / 2} position-y={0.02} renderOrder={1}><planeGeometry args={[5.7, 2.9]} /><meshBasicMaterial map={shade} transparent depthWrite={false} /></mesh>
        <mesh rotation-x={-Math.PI / 2} position={[7, 0.024, 0]} renderOrder={2}><planeGeometry args={[13, 6.4]} /><meshBasicMaterial map={beam} transparent opacity={night ? 1 : 0.35} color={night ? [1.7, 1.6, 1.4] : "#fff"} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
      </group>
      <group ref={guide} visible={false}><mesh rotation-z={-Math.PI / 2} position-x={0.5} scale={[0.3, 1.15, 1]}><coneGeometry args={[0.34, 0.95, 4]} /><meshBasicMaterial color={[2.6, 1, 0.2]} toneMapped={false} /></mesh></group>
      <instancedMesh ref={skid} args={[undefined, undefined, SKIDS]} frustumCulled={false}><planeGeometry args={[0.6, 0.2]} /><meshBasicMaterial color="#0d0a14" transparent opacity={0.42} depthWrite={false} polygonOffset polygonOffsetFactor={-2} /></instancedMesh>
      <instancedMesh ref={puff} args={[undefined, undefined, PUFFS]} frustumCulled={false} renderOrder={5}><planeGeometry args={[1, 1]} /><meshBasicMaterial map={smoke} color={night ? "#8f8ac4" : "#f3d9d2"} transparent opacity={0.4} depthWrite={false} /></instancedMesh>
      <instancedMesh ref={spark} args={[undefined, undefined, SPARKS]} frustumCulled={false}><boxGeometry args={[0.16, 0.022, 0.022]} /><meshBasicMaterial color={[4, 2.2, 0.7]} toneMapped={false} /></instancedMesh>
      <instancedMesh ref={cone} args={[undefined, undefined, CONES.length]} castShadow frustumCulled={false}><ConeShape /><meshStandardMaterial vertexColors roughness={0.5} /></instancedMesh>
    </>
  );
}

function ConeShape() {
  const g = useMemo(() => mergeGeometries([tint(new THREE.CylinderGeometry(0.12, 0.2, 0.28, 16).translate(0, 0.2, 0), "#f0500a"), tint(new THREE.CylinderGeometry(0.075, 0.12, 0.16, 16).translate(0, 0.42, 0), "#f6f2ea"), tint(new THREE.CylinderGeometry(0.025, 0.075, 0.2, 16).translate(0, 0.6, 0), "#f0500a"), tint(new THREE.BoxGeometry(0.46, 0.06, 0.46).translate(0, 0.03, 0), "#f0500a")])!, []);
  return <primitive object={g} attach="geometry" />;
}

/** Contact shadows under the parked cars. */
function Contact({ cars }: { cars: Parked[] }) {
  const tex = useMemo(() => radialTexture([[0, "rgba(8,4,20,.9)"], [0.62, "rgba(8,4,20,.65)"], [1, "rgba(0,0,0,0)"]]), []);
  const r = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    const o = new THREE.Object3D();
    cars.forEach((c, i) => { o.position.set(c.position[0], c.position[1] + 0.016, c.position[2]); o.rotation.set(-Math.PI / 2, 0, c.rotation); o.updateMatrix(); r.current!.setMatrixAt(i, o.matrix); });
    r.current!.instanceMatrix.needsUpdate = true;
  }, [cars]);
  const o = useMemo(() => new THREE.Object3D(), []);
  useFrame(() => {
    let any = false;
    cars.forEach((c, i) => { if (!c.live) return; any = true; o.position.set(c.position[0], 0.016, c.position[2]); o.rotation.set(-Math.PI / 2, 0, c.rotation); o.updateMatrix(); r.current!.setMatrixAt(i, o.matrix); });
    if (any) r.current!.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={r} args={[undefined, undefined, cars.length]} frustumCulled={false} renderOrder={1}><planeGeometry args={[5.6, 2.9]} /><meshBasicMaterial map={tex} transparent depthWrite={false} /></instancedMesh>;
}

export default function DioramaDrive({ paused, onSlow, ...p }: Props & { paused: boolean; onSlow: () => void }) {
  const L = p.night ? LOOK.night : LOOK.dusk;
  const sim = useRef<Sim>({ ...START, vx: 0, vz: 0, w: 0, speed: 0 }), next = useRef(0);
  const parked = useMemo<Parked[]>(() => {
    // fourteen models are enough for a full lot, and every extra one costs a draw call
    const all = brands.flatMap((b) => b.cars), kinds = [...new Set(all.map((c) => c.m))].filter((m) => !m.startsWith("rally_")).slice(0, 9), pool = all.filter((c) => kinds.includes(c.m as CarId) || /jaspe|brasa$|caatinga|relampago|jararaca/.test(c.m)), out: Parked[] = [];
    let n = 0;
    for (const z of [-10, 10]) for (let i = -9; i < 10; i++) {
      if (rnd(i * 3 + z) < 0.26) continue;
      const c = pool[(n++ * 7 + 3) % pool.length];
      out.push({ id: c.m, color: c.c ?? "#fff", position: [i * 3.4, 0, z], rotation: rnd(i + z) > 0.35 ? Math.PI / 2 : -Math.PI / 2 });
    }
    // one car from each brand stands outside its own showroom
    brands.forEach((b, i) => { const c = b.cars[0], s = i < 6 ? -1 : 1; out.push({ id: c.m, color: c.c ?? "#fff", position: [SHOPS[i % 6] - 2.6, 0, s * 39.4], rotation: s < 0 ? -0.5 : 0.5 }); });
    return out;
  }, []);
  const walkers = useMemo<Walker[]>(() => [
    ...CROSSINGS.flatMap((c, i): Walker[] => (p.lite && i > 3 ? [] : [{ x: c[0], z: c[1] + (c[3] - c[1]) * rnd(i + 2), path: c, to: i % 2, hit: 0 }])),
    ...([[-27, -38.4], [13, 38.2], [33, -38.2], [-47, 38.4], [5, -38.6]] as const).slice(0, p.lite ? 2 : 5).map(([x, z]): Walker => ({ x, z, path: null, to: 0, hit: 0 })),
  ], [p.lite]);
  return (
    <Stage paused={paused} camera={{ position: [0, 16, 40], fov: 50 }} bg={L.fog} maxDpr={p.lite ? 1.1 : 1.3} shadows={!p.lite} onSlow={onSlow} label="A parking lot surrounded by showrooms that you can drive around">
      <fog attach="fog" args={[L.fog, 55, 165]} />
      <hemisphereLight args={[L.hemi[0], L.hemi[1], L.hemi[2]]} />
      <Environment key={String(p.night)} resolution={256} frames={1}>
        <color attach="background" args={[p.night ? "#0b0826" : "#5a3560"]} />
        <Lightformer intensity={p.night ? 2.4 : 2} color={p.night ? "#cdd6ff" : "#ffe1c8"} position={[0, 8, 0]} rotation-x={Math.PI / 2} scale={[16, 4, 1]} />
        <Lightformer intensity={p.night ? 3 : 5} color={p.night ? "#e2208c" : "#ffb070"} position={[10, 2.4, -3]} scale={[14, 2.2, 1]} target={[0, 0, 0]} />
        <Lightformer intensity={2.4} color={p.night ? "#2f62ff" : "#c080ff"} position={[-9, 3, 5]} scale={[12, 1.6, 1]} target={[0, 0, 0]} />
        <Lightformer intensity={1.8} color="#ffd9a0" position={[0, 2, 10]} scale={[16, 0.8, 1]} target={[0, 0, 0]} />
      </Environment>
      <Sky night={p.night} />
      <Ground color={p.night ? "#8482a4" : "#f3d9cf"} />
      <Shops />
      <Props3D night={p.night} />
      <Contact cars={parked} />
      <Fleet cars={parked} />
      <Gates next={next} show={p.phase !== "go" || p.mode === "race"} />
      {walkers.map((w, i) => <Suspense key={i} fallback={null}><Person w={w} i={i} car={sim} /></Suspense>)}
      <Player {...p} sim={sim} walkers={walkers} next={next} parked={parked} />
    </Stage>
  );
}
