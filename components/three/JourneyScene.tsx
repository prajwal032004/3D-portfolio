"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { Environment, Instance, Instances, Lightformer } from "@react-three/drei";
import { Suspense, useMemo, useRef } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { projects } from "@/data/profile";
import { Car, Fleet, preloadCar, type Parked } from "./Cars";
import { Stage, radialTexture } from "./Stage";

preloadCar("gt500", true);
preloadCar("gt500");

const { smoothstep, lerp, clamp, damp } = THREE.MathUtils;
const SKY = "#a8c4c8";
// a gentle drive: straight at the stops, bends in between
const curve = new THREE.CatmullRomCurve3([[-40, 0], [0, 0], [40, 0], [74, 8], [108, 16], [142, 13], [178, 3], [214, -2], [250, 4], [286, 14], [322, 16], [360, 12], [400, 10], [440, 10], [480, 10]].map(([x, z]) => new THREE.Vector3(x, 0, z)), false, "centripetal");
curve.arcLengthDivisions = 600;
/** Distance along the road, 0 to 1, where the car pauses: start, four projects, finish. */
export const STOPS = [0.1, 0.25, 0.41, 0.57, 0.73, 0.9];
const at = (t: number) => ({ p: curve.getPointAt(t), d: curve.getTangentAt(t) });
const rnd = (s: number) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

function ribbon(width: number, y: number, from = 0, to = 1, n = 420, offset = 0) {
  const pos: number[] = [], uv: number[] = [], ix: number[] = [];
  for (let i = 0; i <= n; i++) {
    const t = lerp(from, to, i / n), { p, d } = at(t);
    for (const s of [-1, 1]) { const o = offset + (s * width) / 2; pos.push(p.x - d.z * o, y, p.z + d.x * o); uv.push((s + 1) / 2, t * 130); }
    if (i < n) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  return g;
}

function asphalt() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!, im = g.createImageData(256, 256);
  for (let i = 0; i < im.data.length; i += 4) { const v = 70 + Math.random() * 26; im.data.set([v, v, v + 5, 255], i); }
  g.putImageData(im, 0, 0);
  g.fillStyle = "#f3efdf";
  g.fillRect(10, 0, 7, 256); g.fillRect(239, 0, 7, 256);
  g.fillStyle = "#ffc04a";
  g.fillRect(124, 0, 8, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

/** One billboard per project, showing both of its pictures and its name. */
function Billboard({ i, narrow }: { i: number; narrow: boolean }) {
  const pr = projects[i];
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1280; c.height = 800;
    const g = c.getContext("2d")!, t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    const im = new Image();
    im.onload = () => { g.drawImage(im, 0, 0, 1280, 800); t.needsUpdate = true; };
    g.fillStyle = pr.color; g.fillRect(0, 0, 1280, 800);
    im.src = pr.shots[0];
    return t;
  }, [pr]);
  const sign = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1280; c.height = 170;
    const g = c.getContext("2d")!, f = getComputedStyle(document.documentElement).getPropertyValue("--font-head");
    g.fillStyle = pr.color; g.fillRect(0, 0, 1280, 170);
    g.fillStyle = "#fff"; g.font = `italic 700 104px ${f}`; g.textBaseline = "middle";
    g.fillText(pr.name, 34, 92, 1210);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [pr]);
  const t = STOPS[i + 1] + 0.029, { p, d } = at(t), side = narrow ? 0.2 : 6.8;
  return (
    <group position={[p.x - d.z * side, 0, p.z + d.x * side]} rotation-y={Math.atan2(-d.x, -d.z) + (narrow ? 0 : -0.26)} scale={narrow ? 0.66 : 1}>
      <mesh position={[0, 4.4, 0]}><planeGeometry args={[9.6, 6]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
      <mesh position={[0, 8.06, 0]}><planeGeometry args={[9.6, 1.28]} /><meshBasicMaterial map={sign} toneMapped={false} /></mesh>
      <mesh position={[0, 5, -0.2]}><boxGeometry args={[10, 7.8, 0.32]} /><meshStandardMaterial color="#2c2430" roughness={0.6} /></mesh>
      {[-3.4, 3.4].map((x) => <mesh key={x} position={[x, 0.7, -0.35]}><boxGeometry args={[0.3, 1.6, 0.3]} /><meshStandardMaterial color="#2c2430" /></mesh>)}
    </group>
  );
}

function paintGeo(g: THREE.BufferGeometry, c: string) {
  const n = g.index ? g.toNonIndexed() : g, k = new THREE.Color(c), a = new Float32Array(n.attributes.position.count * 3);
  for (let i = 0; i < a.length; i += 3) a.set([k.r, k.g, k.b], i);
  n.setAttribute("color", new THREE.BufferAttribute(a, 3));
  n.deleteAttribute("uv");
  return n;
}
function palm() {
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 7; i++) parts.push(paintGeo(new THREE.CylinderGeometry(0.13 - i * 0.008, 0.16 - i * 0.008, 0.95, 7).rotateZ(-0.03 * i).translate(i * i * 0.022, 0.45 + i * 0.9, 0), i % 2 ? "#7a5a42" : "#6d4f3a"));
  for (let i = 0; i < 11; i++) {
    const leaf = new THREE.PlaneGeometry(2.9, 0.62, 6, 2).rotateX(-Math.PI / 2), p = leaf.attributes.position;
    for (let k = 0; k < p.count; k++) { const u = (p.getX(k) + 1.45) / 2.9; p.setY(k, 0.5 * Math.sin(u * 2.3) - u * u * 1.35 - Math.abs(p.getZ(k)) * 0.5); p.setZ(k, p.getZ(k) * (1 - u * 0.82)); p.setX(k, u * 2.7); }
    leaf.computeVertexNormals();
    parts.push(paintGeo(leaf.rotateY((i / 11) * Math.PI * 2 + (i % 2) * 0.2).translate(0.9, 6.1, 0), i % 2 ? "#3f7046" : "#2f5c3b"));
  }
  return mergeGeometries(parts)!;
}
function tree() {
  return mergeGeometries([paintGeo(new THREE.CylinderGeometry(0.16, 0.24, 1.8, 7).translate(0, 0.9, 0), "#5b4234"), ...[[0, 2.9, 0, 1.4], [0.8, 2.4, 0.3, 1], [-0.8, 2.5, -0.2, 1.05], [0.1, 3.7, 0.1, 0.95]].map(([x, y, z, r], i) => paintGeo(new THREE.IcosahedronGeometry(r, 2).translate(x, y, z), ["#4d7a4a", "#5b8a52", "#416b42", "#679659"][i]))])!;
}

function Land() {
  const road = useMemo(() => ribbon(8.4, 0.02), []), verge = useMemo(() => ribbon(12, 0.01), []), map = useMemo(asphalt, []);
  const palmG = useMemo(palm, []), treeG = useMemo(tree, []);
  const spots = useMemo(() => {
    const out: { x: number; z: number; s: number; r: number; palm: boolean }[] = [];
    for (let i = 0; i < 190; i++) {
      const t = (i + rnd(i)) / 190, side = i % 2 ? 1 : -1, near = rnd(i + 50) > 0.6;
      const off = side * (near ? 7.6 + rnd(i + 9) * 3 : 14 + rnd(i + 9) * 34);
      if (side > 0 && near && STOPS.slice(1, 5).some((s) => t > s - 0.03 && t < s + 0.045)) continue; // keep the billboards clear
      const { p, d } = at(t);
      out.push({ x: p.x - d.z * off, z: p.z + d.x * off, s: 0.8 + rnd(i + 3) * 0.6, r: rnd(i + 4) * 6.28, palm: rnd(i + 77) > 0.5 });
    }
    return out;
  }, []);
  const hills = useMemo(() => Array.from({ length: 26 }, (_, i) => ({ x: -30 + i * 22, z: (i % 2 ? -1 : 1) * (78 + rnd(i) * 30), s: 20 + rnd(i + 8) * 20 })), []);
  const parked = useMemo<Parked[]>(() => ([["911", "#e9c21a", 0.17, -1], ["miata", "#b30d12", 0.335, -1], ["m2", "#1f6fd6", 0.49, -1], ["mustang69", "#c98a10", 0.655, -1], ["aventador", "#3f9b1f", 0.82, -1], ["p930", "#f0f1f3", 0.955, 1]] as const).map(([id, color, t, s]) => { const { p, d } = at(t), o = s * 2.2; return { id, color, position: [p.x - d.z * o, 0.02, p.z + d.x * o], rotation: Math.atan2(-d.z, d.x) + (s < 0 ? Math.PI : 0) }; }), []);
  const shade = useMemo(() => radialTexture([[0, "rgba(30,20,30,.8)"], [0.6, "rgba(30,20,30,.55)"], [1, "rgba(0,0,0,0)"]]), []);
  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position={[220, -0.02, 0]}><planeGeometry args={[900, 420]} /><meshStandardMaterial color="#a9ab7c" roughness={1} /></mesh>
      <mesh geometry={verge}><meshStandardMaterial color="#cbbf98" roughness={1} side={THREE.DoubleSide} /></mesh>
      <mesh geometry={road}><meshStandardMaterial map={map} roughness={0.72} side={THREE.DoubleSide} /></mesh>
      {([[palmG, true], [treeG, false]] as const).map(([g, isPalm]) => (
        <Instances key={String(isPalm)} limit={200} geometry={g}>
          <meshStandardMaterial vertexColors roughness={0.85} side={THREE.DoubleSide} />
          {spots.filter((s) => s.palm === isPalm).map((s, i) => <Instance key={i} position={[s.x, 0, s.z]} rotation={[0, s.r, 0]} scale={s.s} />)}
        </Instances>
      ))}
      <Instances limit={240} renderOrder={1}>
        <planeGeometry args={[3, 3]} /><meshBasicMaterial map={shade} transparent depthWrite={false} opacity={0.5} />
        {spots.map((s, i) => <Instance key={i} position={[s.x + 0.6, 0.03, s.z]} rotation={[-Math.PI / 2, 0, 0]} scale={s.s} />)}
        {parked.map((p, i) => <Instance key={`c${i}`} position={[p.position[0], 0.035, p.position[2]]} rotation={[-Math.PI / 2, 0, p.rotation]} scale={[1.9, 1, 1]} />)}
      </Instances>
      <Instances limit={30}>
        <icosahedronGeometry args={[1, 3]} /><meshStandardMaterial color="#7f9a86" roughness={1} />
        {hills.map((h, i) => <Instance key={i} position={[h.x, -6, h.z]} scale={[h.s * 1.9, h.s, h.s]} />)}
      </Instances>
      <Suspense fallback={null}><Fleet cars={parked} /></Suspense>
    </>
  );
}

function Finish() {
  const { p, d } = at(STOPS[5] + 0.032);
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1400; c.height = 220;
    const g = c.getContext("2d")!, f = getComputedStyle(document.documentElement).getPropertyValue("--font-head");
    g.fillStyle = "#b83610"; g.fillRect(0, 0, 1400, 220);
    g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `italic 700 128px ${f}`; g.fillText("Next stop: your team", 700, 118, 1340);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, []);
  return (
    <group position={[p.x, 0, p.z]} rotation-y={Math.atan2(-d.x, -d.z)}>
      <mesh position={[0, 6.2, 0.2]}><planeGeometry args={[12, 1.9]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
      <mesh position={[0, 6.2, 0]}><boxGeometry args={[12.4, 2.2, 0.3]} /><meshStandardMaterial color="#2c2430" /></mesh>
      {[-5.8, 5.8].map((x) => <mesh key={x} position={[x, 3, 0]}><boxGeometry args={[0.35, 6.2, 0.35]} /><meshStandardMaterial color="#2c2430" /></mesh>)}
    </group>
  );
}

function Trip({ track, color }: { track: React.RefObject<HTMLElement | null>; color: string }) {
  const { camera, size } = useThree();
  const car = useRef<THREE.Group>(null), body = useRef<THREE.Group>(null);
  const wheel = useRef(0), steer = useRef(0);
  const s = useRef({ t: STOPS[0], v: 0, cam: new THREE.Vector3(), look: new THREE.Vector3(), first: true, roll: 0 });
  const shade = useMemo(() => radialTexture([[0, "rgba(10,6,20,.92)"], [0.62, "rgba(10,6,20,.7)"], [1, "rgba(0,0,0,0)"]]), []);
  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05), el = track.current, c = s.current;
    if (!el || !car.current) return;
    // which card is on screen decides which stretch of road we're on
    const cards = el.querySelectorAll<HTMLElement>(".road__stop"), mid = innerHeight * 0.5;
    let x = 0;
    cards.forEach((k, i) => { const r = k.getBoundingClientRect(), next = cards[i + 1]; if (next && r.top < mid) x = i + clamp((mid - r.top) / r.height, 0, 1); });
    // the next stretch is driven during the first part of each card, then the car waits
    const i = Math.min(STOPS.length - 2, Math.floor(Math.max(0, x - 0.45))), f = clamp(x - 0.45 - i, 0, 1);
    const goal = lerp(STOPS[i], STOPS[i + 1], smoothstep(f, 0, 0.8));
    const t0 = c.t;
    c.t = c.first ? goal : damp(c.t, goal, 5, dt);
    el.style.setProperty("--trip", String((c.t - STOPS[0]) / (STOPS[5] - STOPS[0])));
    const L = curve.getLength();
    c.v = damp(c.v, ((c.t - t0) * L) / Math.max(dt, 0.001), 8, dt);
    wheel.current = clamp(c.v, -60, 60) / 0.36;
    const { p, d } = at(clamp(c.t, 0, 0.995)), ahead = at(clamp(c.t + 0.008, 0, 1)).d;
    const yaw = Math.atan2(-d.z, d.x), bend = clamp(-(ahead.x * d.z - ahead.z * d.x) * -6, -0.5, 0.5);
    steer.current = damp(steer.current, -bend, 6, dt);
    c.roll = damp(c.roll, bend * clamp(c.v / 30, -1, 1) * 0.12, 5, dt);
    const lane = 2;
    car.current.position.set(p.x - d.z * lane, 0.02, p.z + d.x * lane);
    car.current.rotation.y = yaw;
    if (body.current) body.current.rotation.x = c.roll;
    const narrow = size.width < 900, rush = clamp(Math.abs(c.v) / 60, 0, 1);
    const b = narrow ? 11 : 9.4 + rush * 2.4, side = narrow ? 1 : -1.4;
    const tp = new THREE.Vector3(p.x - d.x * b - d.z * side, narrow ? 3.6 : 2.5 - rush * 0.4, p.z - d.z * b + d.x * side);
    const tl = new THREE.Vector3(p.x + d.x * 12 - d.z * (narrow ? 0.6 : 0.2), narrow ? 0.2 : 2.5, p.z + d.z * 12 + d.x * (narrow ? 0.6 : 0.2));
    if (c.first) { c.cam.copy(tp); c.look.copy(tl); c.first = false; }
    c.cam.lerp(tp, 1 - Math.exp(-7 * dt));
    c.look.lerp(tl, 1 - Math.exp(-6 * dt));
    camera.position.copy(c.cam);
    camera.lookAt(c.look);
    const cam = camera as THREE.PerspectiveCamera, fov = (narrow ? 52 : 44) + rush * 12;
    if (Math.abs(cam.fov - fov) > 0.05) { cam.fov = damp(cam.fov, fov, 5, dt); cam.updateProjectionMatrix(); }
  });
  return (
    <group ref={car}>
      <group ref={body}><Suspense fallback={<Car id="gt500" lo color={color} />}><Car id="gt500" color={color} wheelSpeed={wheel} steer={steer} lights /></Suspense></group>
      <mesh rotation-x={-Math.PI / 2} position-y={0.02} renderOrder={2}><planeGeometry args={[5.9, 3.1]} /><meshBasicMaterial map={shade} transparent depthWrite={false} /></mesh>
    </group>
  );
}

function Sky() {
  const ref = useRef<THREE.Mesh>(null);
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 4; c.height = 256;
    const g = c.getContext("2d")!, q = g.createLinearGradient(0, 0, 0, 256);
    q.addColorStop(0, "#5f8fa6"); q.addColorStop(0.34, "#8fb3bc"); q.addColorStop(0.5, "#dfe0cd"); q.addColorStop(1, "#dfe0cd");
    g.fillStyle = q; g.fillRect(0, 0, 4, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, []);
  useFrame(({ camera }) => ref.current?.position.copy(camera.position));
  return <mesh ref={ref} renderOrder={-1}><sphereGeometry args={[300, 24, 24]} /><meshBasicMaterial map={tex} side={THREE.BackSide} fog={false} depthWrite={false} toneMapped={false} /></mesh>;
}

function Boards() {
  const narrow = useThree((s) => s.size.width < 900);
  return <>{projects.map((p, i) => <Billboard key={p.slug} i={i} narrow={narrow} />)}</>;
}

export default function JourneyScene({ track, paused }: { track: React.RefObject<HTMLElement | null>; paused: boolean }) {
  return (
    <Stage paused={paused} camera={{ position: [0, 3, 10], fov: 44 }} bg={SKY} maxDpr={1.5} label="A Shelby GT500 driving past a billboard for each project">
      <fog attach="fog" args={["#d3d9cb", 50, 170]} />
      <hemisphereLight args={["#dff1f5", "#8d8758", 1.3]} />
      <directionalLight position={[-30, 50, 30]} intensity={2.6} color="#fff0d2" />
      <Environment resolution={256} frames={1}>
        <color attach="background" args={["#a9c4c8"]} />
        <Lightformer intensity={5} position={[0, 8, 0]} rotation-x={Math.PI / 2} scale={[14, 8, 1]} color="#eaf6ff" />
        <Lightformer intensity={5} position={[-8, 3, 4]} scale={[7, 2, 1]} target={[0, 0, 0]} color="#fff0d2" />
        <Lightformer intensity={0.5} position={[0, -4, 0]} rotation-x={-Math.PI / 2} scale={[20, 20, 1]} color="#6b6848" />
      </Environment>
      <Sky />
      <Land />
      <Boards />
      <Finish />
      <Suspense fallback={null}><Trip track={track} color="#0a3cc0" /></Suspense>
    </Stage>
  );
}
