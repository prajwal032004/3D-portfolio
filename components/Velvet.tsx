"use client";
import dynamic from "next/dynamic";
import { useNearView } from "@/lib/hooks";
const Scene = dynamic(() => import("./three/VelvetScene"), { ssr: false });
export default function Velvet() {
  const { ref, mounted, visible } = useNearView<HTMLDivElement>();
  return <div ref={ref} className="stage">{mounted && <Scene paused={!visible} />}</div>;
}
