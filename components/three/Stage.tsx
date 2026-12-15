"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";

export const NIGHT = "#110d36";

/** A model or graphics failure empties its own scene and leaves the rest of the page alone. */
class Safe extends Component<{ children: ReactNode }, { bad: boolean }> {
  state = { bad: false };
  static getDerivedStateFromError() { return { bad: true }; }
  render() { return this.state.bad ? null : this.props.children; }
}

/** Shared canvas: sleeps off-screen and lowers its resolution if the device starts to struggle. */
export function Stage({ paused, children, camera, bg = NIGHT, maxDpr = 1.6, onMiss, label, shadows = false, onSlow }: {
  paused: boolean; children: ReactNode; camera: { position: [number, number, number]; fov: number }; bg?: string; maxDpr?: number; onMiss?: () => void; label: string; shadows?: boolean; onSlow?: () => void;
}) {
  const [cap, setCap] = useState(maxDpr);
  return (
    <Safe><Canvas
      frameloop={paused ? "never" : "always"}
      dpr={[1, cap]}
      camera={camera}
      shadows={shadows}
      gl={{ antialias: true, powerPreference: "high-performance", stencil: false }}
      onPointerMissed={onMiss}
      aria-label={label}
      role="img"
      style={{ touchAction: "pan-y" }}
    >
      <color attach="background" args={[bg]} />
      <PerformanceMonitor onDecline={() => { setCap((c) => Math.max(0.8, c - 0.25)); onSlow?.(); }} flipflops={3}>
        {children}
      </PerformanceMonitor>
    </Canvas></Safe>
  );
}

/** Softboxes baked once into a reflection map, with the garage's blue, magenta and amber LEDs. */
export function StudioLight({ res = 512 }: { res?: number }) {
  return (
    <Environment resolution={res} frames={1}>
      <color attach="background" args={["#0b0826"]} />
      <Lightformer intensity={3.6} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[11, 3, 1]} />
      <Lightformer intensity={5} position={[-6.5, 2.1, 6]} scale={[11, 1.2, 1]} target={[0, 1, 0]} />
      <Lightformer intensity={5} position={[6.5, 2.1, 6]} scale={[9, 0.9, 1]} target={[0, 1, 0]} />
      <Lightformer intensity={7} color="#2f62ff" position={[-8, 2, -3]} scale={[10, 1.2, 1]} target={[0, 1, 0]} />
      <Lightformer intensity={5} color="#ff2f9a" position={[-2, 1.4, -8]} scale={[8, 0.8, 1]} target={[0, 1, 0]} />
      <Lightformer intensity={5} color="#ff9440" position={[6, 2, -6]} scale={[9, 0.7, 1]} target={[0, 1, 0]} />
      <Lightformer intensity={2} position={[7, 4.2, -3]} scale={[5, 1.2, 1]} target={[0, 0.6, 0]} />
    </Environment>
  );
}

export function radialTexture(stops: [number, string][]) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const q = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  stops.forEach(([a, b]) => q.addColorStop(a, b));
  g.fillStyle = q;
  g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Polished garage floor. Children passed as `mirror` are drawn upside down below it. */
export function GlossFloor({ mirror, size = 90 }: { mirror?: ReactNode; size?: number }) {
  const pool = useMemo(() => radialTexture([[0, "rgba(130,140,255,.5)"], [0.45, "rgba(90,60,190,.2)"], [1, "rgba(0,0,0,0)"]]), []);
  const shade = useMemo(() => radialTexture([[0, "rgba(4,2,18,.96)"], [0.6, "rgba(4,2,18,.85)"], [1, "rgba(0,0,0,0)"]]), []);
  return (
    <>
      {mirror && <group scale={[1, -1, 1]}>{mirror}</group>}
      <mesh rotation-x={-Math.PI / 2}>
        <planeGeometry args={[size, size]} />
        <meshBasicMaterial color="#130f3c" transparent opacity={0.8} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.002} renderOrder={1}>
        <planeGeometry args={[17, 17]} />
        <meshBasicMaterial map={pool} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.004} renderOrder={2}>
        <planeGeometry args={[5.6, 5.6]} />
        <meshBasicMaterial map={shade} transparent depthWrite={false} opacity={0.55} />
      </mesh>
    </>
  );
}

/** LED tubes on the back wall of the garage. */
export function Tubes({ z = -9 }: { z?: number }) {
  const glow = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 16;
    const g = c.getContext("2d")!, q = g.createLinearGradient(0, 0, 256, 0);
    q.addColorStop(0, "rgba(0,0,0,0)"); q.addColorStop(0.5, "rgba(255,255,255,.55)"); q.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = q; g.fillRect(0, 0, 256, 16);
    return new THREE.CanvasTexture(c);
  }, []);
  return (
    <>
      {([[-13, "#2654ff"], [-8.5, "#2654ff"], [-3.5, "#e2208c"], [3.5, "#e2208c"], [8.5, "#ff7a24"], [13, "#2654ff"]] as const).map(([x, c]) => (
        <group key={x} position={[x, 3.2, z]}>
          <mesh><planeGeometry args={[0.12, 7]} /><meshBasicMaterial color={new THREE.Color(c).lerp(new THREE.Color("#fff"), 0.45).multiplyScalar(2)} toneMapped={false} fog={false} /></mesh>
          <mesh position-z={-0.05}><planeGeometry args={[5.5, 7.6]} /><meshBasicMaterial map={glow} color={c} transparent depthWrite={false} blending={THREE.AdditiveBlending} fog={false} /></mesh>
        </group>
      ))}
    </>
  );
}

/** Drag anywhere on the canvas to spin, with inertia. Vertical swipes still scroll the page. */
export function useSpin(start = 0, idle = 0.12) {
  const { gl } = useThree();
  const s = useRef({ y: start, v: idle, down: false, x: 0 });
  useEffect(() => {
    const el = gl.domElement, st = s.current;
    const down = (e: PointerEvent) => { if (e.button) return; st.down = true; st.x = e.clientX; el.style.cursor = "grabbing"; };
    const move = (e: PointerEvent) => {
      if (!st.down) return;
      const dx = (e.clientX - st.x) / el.clientWidth;
      st.x = e.clientX;
      st.y += dx * 5;
      st.v = dx * 160;
    };
    const up = () => { if (st.down) { st.down = false; el.style.cursor = "grab"; } };
    el.style.cursor = "grab";
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, [gl]);
  useFrame((_, dt) => {
    const st = s.current;
    if (st.down) return;
    const d = Math.min(dt, 0.05);
    st.v = THREE.MathUtils.damp(st.v, idle, 2.6, d);
    st.y += st.v * d;
  });
  return s;
}
