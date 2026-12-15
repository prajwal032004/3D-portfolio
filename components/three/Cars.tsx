"use client";
import { carUrl } from "@/lib/carUrl";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { Suspense, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { CarId, CastId } from "@/data/cars";
import { radialTexture } from "./Stage";

const load = (url: string) => useGLTF(url, false, true);
export const preloadCar = (id: CarId, lo = false) => useGLTF.preload(carUrl(id, lo), false, true);
export const preloadCastings = () => useGLTF.preload("/models/castings.glb", false, true);

// Models face +X, are 4.6 units long and stand on y = 0.
export type CarProps = {
  id: CarId;
  color: string;
  lo?: boolean;
  lights?: boolean;
  wheelSpeed?: React.MutableRefObject<number>;
  steer?: React.MutableRefObject<number>;
  shadow?: boolean;
  /** Draws nothing itself and only casts a shadow: the light model does that job for the detailed one. */
  ghost?: boolean;
} & Omit<ThreeElements["group"], "id" | "color">;

const GHOST = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });

export function Car({ id, color, lo = false, lights = false, wheelSpeed, steer, shadow, ghost, ...props }: CarProps) {
  const { scene } = load(carUrl(id, lo));
  const { root, paint, lamps, wheels } = useMemo(() => {
    const root = scene.clone(true);
    const paint: THREE.MeshStandardMaterial[] = [], lamps: THREE.MeshStandardMaterial[] = [], wheels: THREE.Object3D[] = [];
    const done = new Map<THREE.Material, THREE.Material>();
    root.traverse((o) => {
      if (/^wheel_(fl|fr|rl|rr)$/.test(o.name)) wheels.push(o);
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      m.castShadow = !!shadow;
      if (ghost) { m.material = GHOST; m.castShadow = true; return; }
      const src = m.material as THREE.MeshStandardMaterial;
      if (src.name !== "paint" && !src.name.startsWith("lamp")) return;
      let c = done.get(src) as THREE.MeshStandardMaterial;
      if (!c) {
        c = src.clone();
        done.set(src, c);
        if (src.name === "paint") { c.color.set(color); paint.push(c); } else lamps.push(c);
      }
      m.material = c;
    });
    wheels.forEach((w) => (w.rotation.order = "YXZ"));
    return { root, paint, lamps, wheels };
    // colour changes are animated below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene]);
  const want = useMemo(() => new THREE.Color(color), [color]);
  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05);
    paint.forEach((m) => m.color.lerp(want, 1 - Math.exp(-6 * dt)));
    lamps.forEach((m) => (m.emissiveIntensity = THREE.MathUtils.damp(m.emissiveIntensity, lights ? 7 : 0.02, 9, dt)));
    if (wheelSpeed) wheels.forEach((w) => {
      w.rotation.z -= wheelSpeed.current * dt;
      if (steer && w.name[6] === "f") w.rotation.y = steer.current;
    });
  });
  return <group {...props}><primitive object={root} /></group>;
}

/** Headlight glow for the GT500, as two additive sprites (no post-processing cost). */
export function LampGlow({ on }: { on: boolean }) {
  const map = useMemo(() => radialTexture([[0, "rgba(255,255,255,1)"], [0.12, "rgba(225,238,255,.55)"], [0.4, "rgba(170,205,255,.1)"], [1, "rgba(0,0,0,0)"]]), []);
  const g = useRef<THREE.Group>(null);
  const v = useRef(0);
  const tmp = useMemo(() => ({ n: new THREE.Vector3(), c: new THREE.Vector3(), p: new THREE.Vector3() }), []);
  useFrame(({ camera }, dt) => {
    if (!g.current) return;
    v.current = THREE.MathUtils.damp(v.current, on ? 1 : 0, 9, Math.min(dt, 0.05));
    // fade as the car turns away from the camera
    g.current.getWorldDirection(tmp.n);
    tmp.c.copy(camera.position).sub(g.current.getWorldPosition(tmp.p)).normalize();
    const facing = THREE.MathUtils.smoothstep(tmp.n.dot(tmp.c), -0.1, 0.6);
    g.current.children.forEach((s) => (((s as THREE.Sprite).material as THREE.SpriteMaterial).opacity = v.current * facing * 0.75));
  });
  return (
    <group ref={g} position={[2.05, 0.66, 0]} rotation-y={Math.PI / 2}>
      {[-0.66, 0.66].map((x) => (
        <sprite key={x} renderOrder={10} position={[x, 0, 0]} scale={[1.5, 0.66, 1]}>
          <spriteMaterial map={map} transparent blending={THREE.AdditiveBlending} depthWrite={false} depthTest={false} opacity={0} />
        </sprite>
      ))}
    </group>
  );
}

export type Parked = { id: CarId | CastId; color: string; position: [number, number, number]; rotation: number; scale?: number; live?: boolean; tilt?: [roll: number, pitch: number] };

function FleetOf({ id, list, shadow }: { id: CarId | CastId; list: Parked[]; shadow?: boolean }) {
  // rally castings share one file and one texture; full models have a light file each
  const cast = id.startsWith("rally_");
  const { scene: file } = load(cast ? "/models/castings.glb" : carUrl(id as CarId, true));
  const scene = (cast && (file.getObjectByName(id) ?? file.children[0])) || file;
  const parts = useMemo(() => {
    const out: { geo: THREE.BufferGeometry; mat: THREE.Material; m: THREE.Matrix4; paint: boolean }[] = [];
    scene.updateMatrixWorld(true);
    scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const mat = (m.material as THREE.MeshStandardMaterial).clone();
      const paint = mat.name === "paint";
      if (paint) { mat.color.set("#ffffff"); mat.roughness = 0.28; }
      out.push({ geo: m.geometry, mat, m: m.matrixWorld.clone(), paint });
    });
    return out;
  }, [scene]);
  const refs = useRef<(THREE.InstancedMesh | null)[]>([]);
  const tmp = useMemo(() => { const o = new THREE.Object3D(); o.rotation.order = "YXZ"; return { o, mx: new THREE.Matrix4() }; }, []);
  // cars marked live have been pushed, so their place is written again each frame
  useFrame(() => {
    if (!list.some((q) => q.live)) return;
    list.forEach((q, i) => {
      if (!q.live) return;
      tmp.o.position.set(...q.position);
      tmp.o.rotation.set(q.tilt?.[0] ?? 0, q.rotation, q.tilt?.[1] ?? 0);
      tmp.o.scale.setScalar(q.scale ?? 1);
      tmp.o.updateMatrix();
      parts.forEach((p, k) => refs.current[k]?.setMatrixAt(i, tmp.mx.multiplyMatrices(tmp.o.matrix, p.m)));
    });
    refs.current.forEach((im) => { if (im) { im.instanceMatrix.needsUpdate = true; im.frustumCulled = false; } });
  });
  useLayoutEffect(() => {
    const o = new THREE.Object3D(), c = new THREE.Color(), mx = new THREE.Matrix4();
    parts.forEach((p, k) => {
      const im = refs.current[k];
      if (!im) return;
      list.forEach((q, i) => {
        o.position.set(...q.position);
        o.rotation.set(0, q.rotation, 0);
        o.scale.setScalar(q.scale ?? 1);
        o.updateMatrix();
        im.setMatrixAt(i, mx.multiplyMatrices(o.matrix, p.m));
        if (p.paint) im.setColorAt(i, c.set(q.color));
      });
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
      im.computeBoundingSphere();
    });
  }, [parts, list]);
  return <>{parts.map((p, k) => <instancedMesh key={`${k}-${list.length}`} ref={(el) => void (refs.current[k] = el)} args={[p.geo, p.mat, list.length]} castShadow={shadow} raycast={() => null} />)}</>;
}

/** Any number of parked cars in two draw calls per model. */
export function Fleet({ cars, shadow }: { cars: Parked[]; shadow?: boolean }) {
  const groups = useMemo(() => {
    const m = new Map<CarId | CastId, Parked[]>();
    cars.forEach((c) => m.set(c.id, [...(m.get(c.id) ?? []), c]));
    return [...m];
  }, [cars]);
  return <>{groups.map(([id, list]) => <Suspense key={id} fallback={null}><FleetOf id={id} list={list} shadow={shadow} /></Suspense>)}</>;
}
