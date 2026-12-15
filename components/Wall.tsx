"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { brands } from "@/data/profile";
import { useNearView } from "@/lib/hooks";
import ShowroomCard from "./ShowroomCard";

const GarageWall = dynamic(() => import("./three/GarageWall"), { ssr: false, loading: () => <p className="stage__load">Switching on the LEDs</p> });

export default function Wall() {
  const [focus, setFocus] = useState<number | null>(null);
  const [tour, setTour] = useState(false);
  const { ref, mounted, visible } = useNearView<HTMLElement>("900px");
  useEffect(() => {
    if (!tour || !visible) return;
    setFocus((f) => f ?? 0);
    const id = setInterval(() => setFocus((f) => ((f ?? -1) + 1) % brands.length), 3400);
    return () => clearInterval(id);
  }, [tour, visible]);
  useEffect(() => {
    const f = (e: Event) => { if ((e as CustomEvent).detail === "tour") setTour(true); else { setTour(false); setFocus(null); } };
    addEventListener("wall", f);
    return () => removeEventListener("wall", f);
  }, []);
  const go = (i: number | null) => { setTour(false); setFocus(i); };
  return (
    <section ref={ref} id="wall">
      <div className="stage stage--box">
        {mounted && <GarageWall brands={brands} focus={focus} onFocus={go} paused={!visible} />}
        <ShowroomCard brand={focus === null ? null : brands[focus]} onStep={(d) => go(((focus ?? 0) + d + brands.length) % brands.length)} onClose={() => go(null)}
          onCar={(id, paint) => { dispatchEvent(new CustomEvent("studio-car", { detail: { id, paint } })); document.getElementById("studio")?.scrollIntoView({ behavior: "smooth" }); }} />
        <button className="btn tour" onClick={() => setTour((t) => !t)}>{tour ? "Stop the tour" : "Take the tour"}</button>
      </div>
      <div className="chips">{brands.map((x, i) => <button key={x.name} aria-pressed={focus === i} onClick={() => go(i)}>{x.name}</button>)}</div>
    </section>
  );
}
