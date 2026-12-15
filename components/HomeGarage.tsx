"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { paints } from "@/data/cars";
import { brands } from "@/data/profile";
import { useNearView } from "@/lib/hooks";
import ShowroomCard from "./ShowroomCard";

const Scene = dynamic(() => import("./three/HomeGarage"), { ssr: false });

const Progress = dynamic(() => import("./three/LoadNote"), { ssr: false });

export default function HomeGarage() {
  const [paint, setPaint] = useState(paints[0]);
  const [lights, setLights] = useState(true);
  const [focus, setFocus] = useState<number | null>(null);
  const [at, setAt] = useState<"car" | "move" | "wall">("car");
  const { ref, mounted, visible } = useNearView<HTMLElement>("900px");
  const pick = useCallback((i: number | null) => setFocus(i), []);
  useEffect(() => {
    const a = (e: Event) => setPaint((e as CustomEvent<(typeof paints)[number]>).detail), b = () => setLights((l) => !l);
    addEventListener("paint", a);
    addEventListener("headlights", b);
    return () => { removeEventListener("paint", a); removeEventListener("headlights", b); };
  }, []);
  return (
    <section ref={ref} className="hg night-flat" data-at={at}>
      <div className="hg__pin">
        <div className="hg__gl">{mounted && <Scene color={paint.c} lights={lights} focus={focus} onFocus={pick} track={ref} onAt={setAt} paused={!visible} />}</div>
        {mounted && <Progress />}
        <div className="hg__a" inert={at !== "car"}>
          <div><h2>After dark, the garage opens</h2><p>Drag the GT500 to spin it, then keep scrolling. It&apos;s parked in front of something.</p></div>
          <div className="paint">
            <p>{paint.name}</p>
            <div className="swatches" role="group" aria-label="Car paint">{paints.map((s) => <button key={s.c} className="swatch" aria-label={s.name} aria-pressed={s.c === paint.c} onClick={() => setPaint(s)}><i style={{ background: s.c }} /></button>)}</div>
            <button className="switch" role="switch" aria-checked={lights} onClick={() => setLights((l) => !l)}>Headlights <i /></button>
          </div>
        </div>
        <div className="hg__b" inert={at !== "wall"}>
          <h2>Twelve showrooms, 72 cars</h2>
          <Link href="/garage/" className="btn btn--main">Enter the garage</Link>
        </div>
        <ShowroomCard brand={focus === null ? null : brands[focus]} onStep={(d) => setFocus((f) => ((f ?? 0) + d + brands.length) % brands.length)} onClose={() => setFocus(null)} />
      </div>
    </section>
  );
}
