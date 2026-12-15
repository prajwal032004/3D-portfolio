"use client";
import dynamic from "next/dynamic";
import { useState } from "react";
import { useNearView } from "@/lib/hooks";
const PlantLab = dynamic(() => import("./three/PlantLab"), { ssr: false, loading: () => <p className="stage__load">Growing roots</p> });
const NAMES = ["Golden pothos", "Marble queen", "Philodendron", "Monstera adansonii", "Scindapsus", "Neon pothos", "Heartleaf", "Snow queen", "Jade pothos", "Pink princess", "Manjula", "Cebu blue"];
export default function PlantStage() {
  const { ref, mounted, visible } = useNearView<HTMLDivElement>();
  const [h, setH] = useState<number | null>(null);
  return (
    <div ref={ref} className="stage stage--box">
      {mounted && <PlantLab onHover={setH} paused={!visible} />}
      <div className="wallcard" style={{ pointerEvents: "none" }}><h3 style={{ marginBottom: 0 }}>{h === null ? "Click a tube to water it" : NAMES[h]}</h3></div>
    </div>
  );
}
