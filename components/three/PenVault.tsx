"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { useRef, useState } from "react";
import * as THREE from "three";
import { Stage } from "./Stage";
import { PENS, type Pen } from "@/data/pens";

function PenModel({ pen, open }: { pen: Pen; open: boolean }) {
  const cap = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (cap.current) cap.current.position.y = THREE.MathUtils.lerp(cap.current.position.y, open ? 1.0 : 0, dt * 6);
  });
  const bodyMat = (
    <meshPhysicalMaterial
      color={pen.body}
      metalness={pen.metal ? 1 : 0.2}
      roughness={pen.metal ? 0.25 : 0.15}
      clearcoat={pen.metal ? 0 : 1}
      clearcoatRoughness={0.05}
    />
  );
  const trimMat = <meshStandardMaterial color={pen.trim} metalness={1} roughness={0.2} />;
  return (
    <group>
      {/* barrel */}
      <mesh position={[0, -0.6, 0]}>
        <cylinderGeometry args={[0.1, 0.09, 1.7, 32]} />
        {bodyMat}
      </mesh>
      {/* section + nib */}
      <mesh position={[0, -1.55, 0]}>
        <cylinderGeometry args={[0.075, 0.05, 0.2, 24]} />
        <meshStandardMaterial color="#111" />
      </mesh>
      <mesh position={[0, -1.72, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.045, 0.16, 16]} />
        {trimMat}
      </mesh>
      {/* cap */}
      <group ref={cap}>
        <mesh position={[0, 0.6, 0]}>
          <cylinderGeometry args={[0.108, 0.106, 1.15, 32]} />
          {bodyMat}
        </mesh>
        <mesh position={[0, 0.03, 0]}>
          <cylinderGeometry args={[0.112, 0.112, 0.06, 32]} />
          {trimMat}
        </mesh>
        <mesh position={[0, 1.2, 0]}>
          <sphereGeometry args={[0.105, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          {trimMat}
        </mesh>
        {/* clip */}
        <mesh position={[0, 0.72, 0.13]}>
          <boxGeometry args={[0.05, 0.85, 0.025]} />
          {trimMat}
        </mesh>
        <mesh position={[0, 0.3, 0.135]} rotation={[0, 0, Math.PI / 4]}>
          <boxGeometry args={[0.07, 0.07, 0.025]} />
          {trimMat}
        </mesh>
      </group>
    </group>
  );
}

function Carousel({ selected, onSelect }: { selected: number; onSelect: (i: number) => void }) {
  const group = useRef<THREE.Group>(null);
  const [hover, setHover] = useState<number | null>(null);
  const R = 3.2;
  useFrame((s, dt) => {
    if (!group.current) return;
    const target = -(selected / PENS.length) * Math.PI * 2;
    // shortest path
    let cur = group.current.rotation.y;
    let diff = target - cur;
    diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    cur += diff * Math.min(1, dt * 4);
    group.current.rotation.y = cur;
    group.current.children.forEach((c, i) => {
      const lift = i === selected ? 0.5 : hover === i ? 0.25 : 0;
      c.position.y = THREE.MathUtils.lerp(c.position.y, 1.9 + lift + Math.sin(s.clock.elapsedTime * 1.5 + i) * 0.05, dt * 6);
      c.rotation.y += dt * (i === selected ? 0.9 : 0.2);
    });
  });
  return (
    <group ref={group}>
      {PENS.map((p, i) => {
        const a = (i / PENS.length) * Math.PI * 2;
        return (
          <group
            key={i}
            position={[Math.sin(a) * R, 1.9, Math.cos(a) * R]}
            rotation={[0, 0, 0.18]}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHover(i);
              document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => {
              setHover(null);
              document.body.style.cursor = "";
            }}
            onClick={(e) => {
              e.stopPropagation();
              onSelect(i);
            }}
          >
            <PenModel pen={p} open={i === selected} />
          </group>
        );
      })}
    </group>
  );
}

function Aim() {
  const { camera, size } = useThree();
  useFrame(() => {
    const narrow = size.width / size.height < 1;
    camera.position.set(0, narrow ? 4.2 : 3.4, narrow ? 13 : 9.6);
    camera.lookAt(0, 1.7, 0);
  });
  return null;
}

export default function PenVault({ selected, onSelect, paused = false }: { selected: number; onSelect: (i: number) => void; paused?: boolean }) {
  return (
    <Stage paused={paused} camera={{ position: [0, 2.6, 8.6], fov: 38 }} bg="#050609" label="A rotating carousel of Parker pens">
      <ambientLight intensity={0.6} />
      <directionalLight position={[2, 5, 6]} intensity={1.6} />
      <Aim />
      <spotLight position={[0, 8, 6]} angle={0.4} penumbra={0.9} intensity={90} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <circleGeometry args={[5, 64]} />
        <meshStandardMaterial color="#141418" roughness={0.4} metalness={0.5} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[4.9, 5, 96]} />
        <meshStandardMaterial color="#d4a845" emissive="#d4a845" emissiveIntensity={1.5} toneMapped={false} />
      </mesh>
      <Carousel selected={selected} onSelect={onSelect} />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={4} position={[0, 5, 2]} rotation-x={Math.PI / 2} scale={[8, 1, 1]} />
        <Lightformer form="rect" intensity={2} position={[-5, 2, 2]} rotation-y={Math.PI / 2} scale={[2, 6, 1]} />
        <Lightformer form="rect" intensity={2} color="#ffe0a0" position={[5, 2, 2]} rotation-y={-Math.PI / 2} scale={[2, 6, 1]} />
      </Environment>
    </Stage>
  );
}
