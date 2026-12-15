"use client";
import { useFrame } from "@react-three/fiber";
import { Environment, Lightformer, useGLTF } from "@react-three/drei";
import { Suspense, useMemo, useRef } from "react";
import * as THREE from "three";
import { Stage, useSpin } from "./Stage";

function Toy() {
  const { scene } = useGLTF("/models/toycar.glb", false, true);
  const root = useMemo(() => {
    const r = scene.clone(true);
    const box = new THREE.Box3().setFromObject(r), c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3());
    const k = 4 / Math.max(s.x, s.z);
    r.scale.multiplyScalar(k);
    r.position.set(-c.x * k, -box.min.y * k, -c.z * k);
    r.traverse((o) => {
      // real transmission re-renders the scene each frame; tinted glass looks the same at this size
      const m = (o as THREE.Mesh).material as THREE.MeshPhysicalMaterial | undefined;
      if (m?.transmission) { m.transmission = 0; m.transparent = true; m.opacity = 0.35; }
    });
    return r;
  }, [scene]);
  const spin = useSpin(0.5, 0.14);
  const g = useRef<THREE.Group>(null);
  useFrame(() => { if (g.current) g.current.rotation.y = spin.current.y; });
  return <group ref={g}><primitive object={root} /></group>;
}

export default function VelvetScene({ paused }: { paused: boolean }) {
  return (
    <Stage paused={paused} camera={{ position: [0, 2.9, 5.6], fov: 34 }} bg="#1d0f45" label="A die-cast toy car on red velvet. Drag to spin it.">
      <spotLight position={[3, 6, 4]} angle={0.5} penumbra={1} intensity={70} color="#fff1e0" />
      <pointLight position={[-4, 1.5, -2]} intensity={40} color="#5a3cff" />
      <pointLight position={[4, 1, -3]} intensity={30} color="#ff2d7a" />
      <Environment resolution={256} frames={1}>
        <Lightformer intensity={3} position={[0, 5, 1]} rotation-x={Math.PI / 2} scale={[6, 2, 1]} />
        <Lightformer intensity={2} color="#8a7bff" position={[-5, 2, 0]} scale={[4, 2, 1]} target={[0, 1, 0]} />
        <Lightformer intensity={2} color="#ff6aa0" position={[5, 2, -2]} scale={[4, 2, 1]} target={[0, 1, 0]} />
      </Environment>
      <Suspense fallback={null}><group position-y={-0.55}><Toy /></group></Suspense>
    </Stage>
  );
}
