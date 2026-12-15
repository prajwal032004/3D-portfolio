"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useRef } from "react";
import * as THREE from "three";
import type { CarId } from "@/data/cars";
import { Car, LampGlow } from "./Cars";
import { GlossFloor, NIGHT, Stage, StudioLight, Tubes, useSpin } from "./Stage";

function Rig() {
  const { camera, size } = useThree();
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera, { width: w, height: h } = size, d = Math.max(9.6, 14 / (w / h));
    cam.position.set(Math.cos(0.7) * d, 1.4, Math.sin(0.7) * d);
    cam.setViewOffset(w, h, w > 900 ? -w * 0.12 : 0, w > 900 ? -h * 0.02 : -h * 0.02, w, h);
    cam.lookAt(0, 0.6, 0);
    return () => cam.clearViewOffset();
  }, [camera, size]);
  return null;
}

/** New cars roll in from the left and settle on the turntable. The light model shows first while the full one loads. */
function Show({ id, color, lights }: { id: CarId; color: string; lights: boolean }) {
  const spin = useSpin(0, 0.18);
  const a = useRef<THREE.Group>(null), b = useRef<THREE.Group>(null);
  const x = useRef(-9), was = useRef<CarId | null>(null);
  useFrame((_, dt) => {
    if (was.current !== id) { was.current = id; x.current = -9; spin.current.y = 0.25; }
    x.current = THREE.MathUtils.damp(x.current, 0, 4.2, Math.min(dt, 0.05));
    for (const g of [a.current, b.current]) if (g) { g.rotation.y = spin.current.y; g.position.x = x.current; }
  });
  return (
    <>
      <group ref={a}>
        <Suspense fallback={null}>
          <Suspense key={id} fallback={<Car id={id} lo color={color} />}><Car id={id} color={color} lights={lights} /></Suspense>
        </Suspense>
        {id === "gt500" && <LampGlow on={lights} />}
      </group>
      <GlossFloor mirror={<group ref={b}><Suspense fallback={null}><Car key={id} id={id} lo color={color} /></Suspense></group>} />
    </>
  );
}

export default function StudioScene({ id, color, lights, paused }: { id: CarId; color: string; lights: boolean; paused: boolean }) {
  return (
    <Stage paused={paused} camera={{ position: [7, 1.5, 6], fov: 26 }} label="Car on a studio turntable. Drag to spin it.">
      <fog attach="fog" args={[NIGHT, 13, 46]} />
      <spotLight position={[5, 7, 6]} angle={0.5} penumbra={0.9} intensity={380} />
      <Rig />
      <StudioLight />
      <Tubes z={-10} />
      <Show id={id} color={color} lights={lights} />
    </Stage>
  );
}
