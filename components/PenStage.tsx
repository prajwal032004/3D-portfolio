"use client";
import dynamic from "next/dynamic";
import { useState } from "react";
import { PENS } from "@/data/pens";
import { useNearView } from "@/lib/hooks";
const PenVault = dynamic(() => import("./three/PenVault"), { ssr: false, loading: () => <p className="stage__load">Opening the cases</p> });
export default function PenStage() {
  const { ref, mounted, visible } = useNearView<HTMLDivElement>();
  const [i, setI] = useState(0);
  const go = (d: number) => setI((s) => (s + d + PENS.length) % PENS.length);
  return (
    <>
      <div ref={ref} className="stage" style={{ height: "min(70svh, 680px)" }}>{mounted && <PenVault selected={i} onSelect={setI} paused={!visible} />}</div>
      <div className="penbar"><button className="btn" onClick={() => go(-1)}>Previous</button><div className="penlabel" aria-live="polite"><strong>{PENS[i].name}</strong></div><button className="btn" onClick={() => go(1)}>Next</button></div>
    </>
  );
}
