"use client";
import { useFrame } from "@react-three/fiber";
import { Environment, Lightformer, Float } from "@react-three/drei";
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Stage } from "./Stage";

function rand(seed: number) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

const leafGeo = (() => {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(0.22, 0.05, 0.32, 0.3, 0.2, 0.52);
  s.bezierCurveTo(0.12, 0.66, 0.04, 0.72, 0, 0.8);
  s.bezierCurveTo(-0.04, 0.72, -0.12, 0.66, -0.2, 0.52);
  s.bezierCurveTo(-0.32, 0.3, -0.22, 0.05, 0, 0);
  const g = new THREE.ShapeGeometry(s, 16);
  // give it a gentle fold along the midrib
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    p.setZ(i, Math.abs(x) * 0.35);
  }
  g.computeVertexNormals();
  return g;
})();

function Cutting({ seed, x, y, hovered, watered }: { seed: number; x: number; y: number; hovered: boolean; watered: number }) {
  const leaves = useMemo(
    () =>
      Array.from({ length: 2 + Math.floor(rand(seed) * 3) }, (_, i) => ({
        len: 0.35 + rand(seed + i) * 0.55,
        yaw: (rand(seed * 3 + i) - 0.5) * 2.6,
        tilt: 0.35 + rand(seed * 7 + i) * 0.6,
        size: 0.55 + rand(seed * 5 + i) * 0.55,
        variegated: rand(seed * 11 + i) > 0.6,
      })),
    [seed]
  );
  const roots = useMemo(
    () =>
      mergeGeometries(Array.from({ length: 4 }, (_, i) => {
        const pts = [new THREE.Vector3(0, -0.05, 0)];
        for (let k = 1; k < 6; k++)
          pts.push(new THREE.Vector3((rand(seed + i * 9 + k) - 0.5) * 0.14, -0.05 - k * 0.18, (rand(seed + i * 4 + k) - 0.5) * 0.14));
        return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.008, 5, false);
      }))!,
    [seed]
  );
  const group = useRef<THREE.Group>(null);
  const bubbles = useRef<THREE.Group>(null);
  useFrame((s, dt) => {
    const t = s.clock.elapsedTime;
    if (group.current) {
      const amp = hovered ? 0.18 : 0.05;
      group.current.rotation.z = Math.sin(t * 1.3 + seed) * amp;
      group.current.rotation.x = Math.cos(t * 0.9 + seed) * amp * 0.6;
      const sc = hovered ? 1.12 : 1;
      group.current.scale.setScalar(THREE.MathUtils.damp(group.current.scale.x, sc, 6, Math.min(dt, 0.05)));
    }
    if (bubbles.current) {
      bubbles.current.children.forEach((b, i) => {
        const age = t - watered - i * 0.12;
        b.visible = watered > 0 && age > 0 && age < 1.6;
        b.position.y = -1.05 + age * 0.7;
        b.position.x = Math.sin(age * 8 + i) * 0.04;
      });
    }
  });

  return (
    <group position={[x, y, 0]}>
      {/* tube */}
      <mesh position={[0, -0.55, 0]}>
        <cylinderGeometry args={[0.13, 0.13, 1.2, 24, 1, true]} />
        <meshPhysicalMaterial color="#ffffff" transparent opacity={0.22} roughness={0.02} metalness={0} clearcoat={1} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, -1.15, 0]}>
        <sphereGeometry args={[0.13, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
        <meshPhysicalMaterial color="#ffffff" transparent opacity={0.22} roughness={0.02} side={THREE.DoubleSide} />
      </mesh>
      {/* water */}
      <mesh position={[0, -0.72, 0]}>
        <cylinderGeometry args={[0.115, 0.115, 0.86, 20]} />
        <meshStandardMaterial color="#c8d27a" transparent opacity={0.45} emissive="#6d7a2a" emissiveIntensity={hovered ? 0.6 : 0.15} />
      </mesh>
      <group position={[0, -0.25, 0]}>
        <mesh geometry={roots}><meshStandardMaterial color="#efe6cf" /></mesh>
      </group>
      <group ref={bubbles}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <mesh key={i} visible={false}>
            <sphereGeometry args={[0.025, 8, 8]} />
            <meshStandardMaterial color="#ffffff" transparent opacity={0.8} />
          </mesh>
        ))}
      </group>
      {/* stem + leaves */}
      <group ref={group}>
        {leaves.map((l, i) => (
          <group key={i} rotation={[0, l.yaw, l.tilt * (i % 2 ? 1 : -1)]}>
            <mesh position={[0, l.len / 2, 0]}>
              <cylinderGeometry args={[0.012, 0.016, l.len, 6]} />
              <meshStandardMaterial color="#5d8a3a" />
            </mesh>
            <mesh geometry={leafGeo} position={[0, l.len, 0]} rotation={[0.5, 0, 0]} scale={l.size}>
              <meshStandardMaterial
                color={l.variegated ? "#9fcf5b" : "#3f8f3a"}
                emissive="#2f6a1e"
                emissiveIntensity={hovered ? 0.35 : 0.05}
                roughness={0.45}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

function Shelf({ onHover }: { onHover: (s: number | null) => void }) {
  const [hover, setHover] = useState<number | null>(null);
  const [watered, setWatered] = useState<Record<number, number>>({});
  const clock = useRef(0);
  useFrame((s) => (clock.current = s.clock.elapsedTime));
  const planks = [1.9, 0.1, -1.7];
  const cuts = planks.flatMap((y, r) =>
    Array.from({ length: 4 }, (_, c) => ({ id: r * 4 + c, x: -2.1 + c * 1.4 + (r % 2 ? 0.35 : 0), y }))
  );
  const scene = useRef<THREE.Group>(null);
  useFrame((s) => {
    if (scene.current) {
      scene.current.rotation.y = THREE.MathUtils.lerp(scene.current.rotation.y, s.pointer.x * 0.35, 0.05);
      scene.current.rotation.x = THREE.MathUtils.lerp(scene.current.rotation.x, -s.pointer.y * 0.12, 0.05);
    }
  });
  return (
    <group ref={scene}>
      {/* wall */}
      <mesh position={[0, 0, -0.5]}>
        <planeGeometry args={[12, 9]} />
        <meshStandardMaterial color="#e9e6df" roughness={0.95} />
      </mesh>
      {/* ropes */}
      {[-3, 3].map((x) => (
        <mesh key={x} position={[x, 0.6, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 6, 8]} />
          <meshStandardMaterial color="#d8ccb0" roughness={1} />
        </mesh>
      ))}
      {planks.map((y, i) => (
        <mesh key={y} position={[0, y, 0]}>
          <boxGeometry args={[6.4, 0.14, 0.55]} />
          <meshStandardMaterial color={i === 1 ? "#c9a46b" : "#8a7b6b"} roughness={0.8} />
        </mesh>
      ))}
      {cuts.map((c) => (
        <group
          key={c.id}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHover(c.id);
            onHover(c.id);
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            setHover(null);
            onHover(null);
            document.body.style.cursor = "";
          }}
          onClick={(e) => {
            e.stopPropagation();
            setWatered((w) => ({ ...w, [c.id]: clock.current }));
          }}
        >
          <Cutting seed={c.id + 1} x={c.x} y={c.y + 0.07} hovered={hover === c.id} watered={watered[c.id] ?? 0} />
          {/* invisible hit box */}
          <mesh position={[c.x, c.y, 0]} visible={false}>
            <boxGeometry args={[0.9, 2.2, 0.6]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export default function PlantLab({ onHover, paused = false }: { onHover: (s: number | null) => void; paused?: boolean }) {
  return (
    <Stage paused={paused} camera={{ position: [0, 0.2, 8.2], fov: 42 }} bg="#0c100c" maxDpr={1.5} label="Plant cuttings rooting in test tubes on a rope shelf">
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 5, 6]} intensity={1.6} />
      <pointLight position={[-4, 2, 3]} intensity={8} color="#ffe2a8" />
      <Float speed={0.8} rotationIntensity={0} floatIntensity={0.15}>
        <Shelf onHover={onHover} />
      </Float>
      <Environment resolution={64} frames={1}>
        <Lightformer intensity={2} position={[0, 5, 5]} scale={[10, 4, 1]} />
      </Environment>
    </Stage>
  );
}
