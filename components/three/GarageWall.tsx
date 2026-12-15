"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { Instance, Instances } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import type { Brand } from "@/data/profile";
import { Fleet, type Parked } from "./Cars";
import { Stage, StudioLight, radialTexture } from "./Stage";

const W = 3.5, H = 1.72, D = 1.5, GAP = 0.1;

/** Four showrooms across on a desktop, three on a tablet, two on a phone. */
export const columnsFor = (aspect: number) => (aspect > 1.15 ? 4 : aspect > 0.7 ? 3 : 2);
export const wallSize = (cols: number, total: number) => ({ w: cols * (W + GAP), h: Math.ceil(total / cols) * (H + GAP) });
export function boxPosition(i: number, total: number, cols: number): [number, number, number] {
  const rows = Math.ceil(total / cols);
  return [((i % cols) - (cols - 1) / 2) * (W + GAP), (rows - 1 - Math.floor(i / cols)) * (H + GAP) + H / 2, 0];
}

export function labelTexture(b: Brand) {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 503;
  const g = c.getContext("2d")!;
  g.fillStyle = b.bg;
  g.fillRect(0, 0, 1024, 503);
  // LED wash from the strip above
  const wash = g.createRadialGradient(512, -60, 20, 512, -60, 620);
  wash.addColorStop(0, b.accent + "8c");
  wash.addColorStop(1, b.accent + "00");
  g.fillStyle = wash;
  g.fillRect(0, 0, 1024, 503);
  b.stripes?.forEach((s, i) => {
    g.fillStyle = s;
    g.beginPath();
    g.moveTo(60 + i * 34, 503); g.lineTo(86 + i * 34, 503); g.lineTo(266 + i * 34, 0); g.lineTo(240 + i * 34, 0);
    g.fill();
  });
  const family = getComputedStyle(document.documentElement).getPropertyValue("--font-head") || "sans-serif";
  let px = 176;
  do { g.font = `italic 700 ${px}px ${family}`; px -= 6; } while (g.measureText(b.name).width > 660);
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.lineJoin = "round";
  g.lineWidth = 14;
  g.strokeStyle = b.bg;
  g.strokeText(b.name, b.stripes ? 560 : 512, 190);
  g.shadowColor = b.accent;
  g.shadowBlur = 34;
  g.fillStyle = b.color;
  g.fillText(b.name, b.stripes ? 560 : 512, 190);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function Showroom({ brand, pos, active, onSelect }: { brand: Brand; pos: [number, number, number]; active: boolean; onSelect?: () => void }) {
  const [hover, setHover] = useState(false);
  const tex = useMemo(() => labelTexture(brand), [brand]);
  const sign = useRef<THREE.MeshBasicMaterial>(null), led = useRef<THREE.MeshBasicMaterial>(null);
  const tint = useMemo(() => new THREE.Color(brand.accent).lerp(new THREE.Color("#fff"), 0.6), [brand]);
  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05), k = active ? 1.15 : hover ? 1.1 : 0.82;
    if (sign.current) sign.current.color.setScalar(THREE.MathUtils.damp(sign.current.color.r, k, 6, dt));
    if (led.current) led.current.color.copy(tint).multiplyScalar(active || hover ? 4 : 2.4);
  });
  return (
    <group position={pos}>
      <mesh
        position={[0, 0, -D / 2 + 0.01]}
        onPointerOver={onSelect && ((e) => { e.stopPropagation(); setHover(true); document.body.style.cursor = "pointer"; })}
        onPointerOut={onSelect && (() => { setHover(false); document.body.style.cursor = ""; })}
        onClick={onSelect && ((e) => { e.stopPropagation(); onSelect(); })}
      >
        <planeGeometry args={[W, H]} />
        <meshBasicMaterial ref={sign} map={tex} fog={false} />
      </mesh>
      <mesh position={[0, H / 2 - 0.1, D / 2 - 0.12]}>
        <boxGeometry args={[W - 0.2, 0.03, 0.04]} />
        <meshBasicMaterial ref={led} toneMapped={false} fog={false} />
      </mesh>
    </group>
  );
}

/** The cabinet itself: signs, shelves and six cars in every showroom. */
export function WallContent({ brands, cols, focus, onFocus, cars = true }: { brands: Brand[]; cols: number; focus: number | null; onFocus?: (i: number | null) => void; cars?: boolean }) {
  useEffect(() => () => void (document.body.style.cursor = ""), []);
  const pos = useMemo(() => brands.map((_, i) => boxPosition(i, brands.length, cols)), [brands, cols]);
  const parked = useMemo<Parked[]>(() => brands.flatMap((b, i) => b.cars.map((c, k) => ({
    id: c.m,
    color: c.c ?? "#ffffff",
    position: [pos[i][0] + (k - 2.5) * 0.545, pos[i][1] - H / 2 + 0.065, 0.16 + (k % 2) * 0.16] as [number, number, number],
    rotation: -1.2 + ((i * 7 + k * 3) % 5) * 0.05,
    scale: 0.17,
  }))), [brands, pos]);
  const shade = useMemo(() => radialTexture([[0, "rgba(10,6,40,.85)"], [0.55, "rgba(10,6,40,.6)"], [1, "rgba(0,0,0,0)"]]), []);
  return (
    <>
      <Instances limit={64}>
        <boxGeometry />
        <meshStandardMaterial color="#f4f4fb" emissive="#5d5c86" emissiveIntensity={0.55} roughness={0.5} />
        {pos.flatMap(([x, y], i) => [
          <Instance key={`f${i}`} position={[x, y - H / 2 + 0.03, 0]} scale={[W, 0.06, D]} />,
          <Instance key={`a${i}`} position={[x - W / 2, y, 0]} scale={[0.05, H, D]} />,
          <Instance key={`b${i}`} position={[x + W / 2, y, 0]} scale={[0.05, H, D]} />,
        ])}
      </Instances>
      {/* navy fascia over each showroom, like the real shelves */}
      <Instances limit={24}>
        <boxGeometry />
        <meshStandardMaterial color="#2b2560" roughness={0.5} />
        {pos.map(([x, y], i) => <Instance key={i} position={[x, y + H / 2, 0.02]} scale={[W + GAP, 0.15, D + 0.04]} />)}
      </Instances>
      <Instances limit={100} renderOrder={1}>
        <planeGeometry args={[0.95, 0.6]} />
        <meshBasicMaterial map={shade} transparent depthWrite={false} />
        {parked.map((p, i) => <Instance key={i} position={[p.position[0], p.position[1] + 0.004, p.position[2]]} rotation={[-Math.PI / 2, 0, p.rotation]} />)}
      </Instances>
      {brands.map((b, i) => <Showroom key={b.name} brand={b} pos={pos[i]} active={focus === i} onSelect={onFocus && (() => onFocus(i))} />)}
      {cars && <Suspense fallback={null}><Fleet cars={parked} /></Suspense>}
    </>
  );
}

function Director({ focus, total, cols }: { focus: number | null; total: number; cols: number }) {
  const { camera, size } = useThree();
  const look = useRef(new THREE.Vector3(0, 2.6, 0)), p = useRef(new THREE.Vector3()), l = useRef(new THREE.Vector3());
  useFrame(({ pointer }, dt) => {
    const aspect = size.width / size.height, t = Math.tan(THREE.MathUtils.degToRad(19));
    if (focus === null) {
      const { w, h } = wallSize(cols, total), mid = h / 2;
      const z = Math.max((w / 2 + 0.25) / (t * aspect), (h / 2 + 0.25) / t) + D / 2;
      p.current.set(pointer.x * 1.6, mid + pointer.y * 0.7, z);
      l.current.set(0, mid, 0);
    } else {
      const [x, y] = boxPosition(focus, total, cols);
      p.current.set(x + pointer.x * 0.7, y + 0.16 + pointer.y * 0.25, Math.max(3.6, (W / 2 + 0.1) / (t * aspect) + D / 2));
      l.current.set(x, y - 0.1, 0);
    }
    const k = 1 - Math.exp(-3.4 * Math.min(dt, 0.05));
    camera.position.lerp(p.current, k);
    look.current.lerp(l.current, k);
    camera.lookAt(look.current);
  });
  return null;
}

function Content(p: { brands: Brand[]; focus: number | null; onFocus: (i: number | null) => void }) {
  const cols = columnsFor(useThree((s) => s.size.width / s.size.height));
  return (<><WallContent {...p} cols={cols} /><Director focus={p.focus} total={p.brands.length} cols={cols} /></>);
}

export default function GarageWall({ brands, focus, onFocus, paused }: { brands: Brand[]; focus: number | null; onFocus: (i: number | null) => void; paused: boolean }) {
  return (
    <Stage paused={paused} camera={{ position: [0, 3, 15], fov: 38 }} onMiss={() => onFocus(null)} label="Twelve miniature brand showrooms on a wall, six cars in each">
      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 6, 8]} intensity={1.6} />
      <StudioLight res={256} />
      <Content brands={brands} focus={focus} onFocus={onFocus} />
    </Stage>
  );
}
