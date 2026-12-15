"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { Suspense, useRef, useState } from "react";
import * as THREE from "three";
import { brands } from "@/data/profile";
import { Car, LampGlow, preloadCar } from "./Cars";
import { GlossFloor, NIGHT, Stage, StudioLight, Tubes, useSpin } from "./Stage";
import { WallContent, boxPosition, columnsFor, wallSize } from "./GarageWall";

preloadCar("gt500");
preloadCar("gt500", true);

const { smoothstep, lerp, clamp } = THREE.MathUtils;
const WALL_Z = -13, WALL_S = 1.9, WALL_Y = 0.12;

type Props = { color: string; lights: boolean; focus: number | null; onFocus: (i: number | null) => void; track: React.RefObject<HTMLElement | null>; onAt: (at: "car" | "move" | "wall") => void };

/** One scroll: the GT500 pulls away and the camera rises to the wall it was parked in front of. */
function Scene({ color, lights, focus, onFocus, track, onAt }: Props) {
  const { camera, size } = useThree();
  const aspect = size.width / size.height, cols = columnsFor(aspect), total = brands.length;
  const spin = useSpin(0, 0.1);
  const a = useRef<THREE.Group>(null), b = useRef<THREE.Group>(null);
  const speed = useRef(0);
  const s = useRef({ p: 0, at: "", from: 0, focusK: 0 });
  const v = useRef({ pos: new THREE.Vector3(8, 1.25, 5.5), look: new THREE.Vector3(0, 0.6, 0), tp: new THREE.Vector3(), tl: new THREE.Vector3(), first: true });
  const [wall, setWall] = useState(false);

  useFrame(({ pointer, clock }, raw) => {
    const dt = Math.min(raw, 0.05), el = track.current, st = s.current, cam = camera as THREE.PerspectiveCamera;
    if (!el) return;
    if (!wall && clock.elapsedTime > 1.2) setWall(true); // the car gets the network and GPU to itself first
    const r = el.getBoundingClientRect();
    const p = clamp(-r.top / Math.max(1, r.height - innerHeight), 0, 1);
    st.p = p;
    el.style.setProperty("--p", p.toFixed(4));
    const at = p < 0.18 ? "car" : p > 0.78 ? "wall" : "move";
    if (at !== st.at) { st.at = at; onAt(at); if (at !== "wall") onFocus(null); }

    // the car: free to spin, then straightens up and drives out of frame
    const go = smoothstep(p, 0.14, 0.56), straight = smoothstep(p, 0.1, 0.24);
    if (straight === 0) st.from = spin.current.y;
    const yaw = lerp(st.from, Math.round(st.from / (Math.PI * 2)) * Math.PI * 2, straight), x = go * go * 34;
    speed.current = THREE.MathUtils.damp(speed.current, clamp((x - (a.current?.position.x ?? 0)) / Math.max(dt, 0.001), -40, 40) / 0.36, 12, dt);
    for (const g of [a.current, b.current]) if (g) { g.rotation.y = yaw; g.position.x = x; g.visible = x < 33; }

    // the camera
    const wide = size.width > 900, ang = 0.6, d = wide ? Math.max(9.8, 19 / aspect) : Math.min(21, 9.4 / Math.min(1, aspect * 1.35));
    const k = smoothstep(p, 0.16, 0.76), { w, h } = wallSize(cols, total), t = Math.tan(THREE.MathUtils.degToRad(17));
    const head = size.width > 900 ? 1.17 : 1.12; // room for the heading
    const wz = WALL_Z + WALL_S * (Math.max((w / 2 + 0.2) / (t * aspect), (h * head) / 2 / t) + 0.75), wy = WALL_Y + (WALL_S * h * head) / 2;
    const c = v.current;
    const inX = Math.cos(ang) * d, inZ = Math.sin(ang) * d;
    c.tp.set(lerp(inX, pointer.x * 1.5, k), lerp(1.25 + pointer.y * 0.3, wy, k), lerp(inZ, wz, k));
    c.tl.set(0, lerp(0.6, wy, k), lerp(0, WALL_Z, k));
    if (p > 0.78 && focus !== null) {
      const [fx, fy] = boxPosition(focus, total, cols);
      const side = wide ? -0.45 : 0, up = wide ? 0 : -0.75;
      c.tp.set(fx * WALL_S + pointer.x + side, WALL_Y + (fy + 0.14 + up) * WALL_S + pointer.y * 0.3, WALL_Z + WALL_S * Math.max(wide ? 4.6 : 4, 1.95 / (t * aspect) + 0.8));
      c.tl.set(fx * WALL_S + side, WALL_Y + (fy - 0.06 + up) * WALL_S, WALL_Z);
    }
    const e = c.first ? 1 : 1 - Math.exp(-(focus !== null || st.focusK > 0.01 ? 3.6 : 9) * dt);
    st.focusK = THREE.MathUtils.damp(st.focusK, focus !== null ? 1 : 0, 2, dt);
    c.first = false;
    c.pos.lerp(c.tp, e);
    c.look.lerp(c.tl, e);
    cam.position.copy(c.pos);
    const fov = lerp(24, 34, k);
    const off = 1 - smoothstep(p, 0.14, 0.5);
    cam.fov = fov;
    if (off > 0.002) cam.setViewOffset(size.width, size.height, wide ? -size.width * 0.15 * off : 0, wide ? -size.height * 0.03 * off : size.height * 0.1 * off, size.width, size.height);
    else if (cam.view?.enabled) cam.clearViewOffset();
    cam.lookAt(c.look);
    cam.updateProjectionMatrix();
  });

  return (
    <>
      <group ref={a}><Suspense fallback={<Car id="gt500" lo color={color} />}><Car id="gt500" color={color} lights={lights} wheelSpeed={speed} /></Suspense><LampGlow on={lights} /></group>
      <GlossFloor mirror={<group ref={b}><Suspense fallback={null}><Car id="gt500" lo color={color} /></Suspense></group>} />
      <group position={[0, WALL_Y, WALL_Z]} scale={WALL_S}>
        <WallContent brands={brands} cols={cols} focus={focus} onFocus={onFocus} cars={wall} />
      </group>
      <Tubes z={WALL_Z - 2.5} />
    </>
  );
}

export default function HomeGarage({ paused, ...p }: Props & { paused: boolean }) {
  return (
    <Stage paused={paused} camera={{ position: [8, 1.25, 5.5], fov: 24 }} onMiss={() => p.onFocus(null)} label="A Shelby GT500 parked in front of a wall of twelve miniature showrooms. Drag to spin the car.">
      <fog attach="fog" args={[NIGHT, 26, 95]} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[4, 9, 8]} intensity={1.3} />
      <spotLight position={[5, 7, 6]} angle={0.5} penumbra={0.9} intensity={380} />
      <StudioLight />
      <Scene {...p} />
    </Stage>
  );
}
