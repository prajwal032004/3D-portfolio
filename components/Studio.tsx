"use client";
/* eslint-disable @next/next/no-img-element */
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { carById, cars, paints, type CarId } from "@/data/cars";
import { useNearView } from "@/lib/hooks";

const StudioScene = dynamic(() => import("./three/StudioScene"), { ssr: false });

export default function Studio({ children }: { children?: React.ReactNode }) {
  const [car, setCar] = useState(cars[0]);
  const [paint, setPaint] = useState(cars[0].paint);
  const [lights, setLights] = useState(true);
  const { ref, mounted, visible } = useNearView<HTMLElement>();
  useEffect(() => {
    const f = (e: Event) => { const { id, paint } = (e as CustomEvent<{ id: CarId; paint?: string }>).detail; setCar(carById[id]); setPaint(paint ?? carById[id].paint); };
    const a = (e: Event) => setPaint((e as CustomEvent<{ c: string }>).detail.c), b = () => setLights((l) => !l);
    addEventListener("studio-car", f);
    addEventListener("paint", a);
    addEventListener("headlights", b);
    return () => { removeEventListener("studio-car", f); removeEventListener("paint", a); removeEventListener("headlights", b); };
  }, []);
  return (
    <section ref={ref} id="studio">
      <div className="stage stage--head">
        {children && <header>{children}</header>}
        {mounted && <StudioScene id={car.id} color={paint} lights={lights} paused={!visible} />}
        <div className="stage__ui">
          <p className="carname">{car.name}</p>
          {!car.livery && <div className="swatches" role="group" aria-label="Paint">
            {[{ name: "Original", c: car.paint }, ...paints.filter((p) => p.c !== car.paint)].map((p) => <button key={p.c} className="swatch" aria-label={p.name} aria-pressed={paint === p.c} onClick={() => setPaint(p.c)}><i style={{ background: p.c }} /></button>)}
          </div>}
        </div>
      </div>
      <div className="picker" data-lenis-prevent-wheel>
        {cars.map((c) => <button key={c.id} onPointerEnter={() => import("./three/Cars").then((m) => m.preloadCar(c.id))} aria-pressed={c.id === car.id} onClick={() => { setCar(c); setPaint(c.paint); }}><img src={`/cars/${c.id}.webp`} alt="" width={380} height={150} loading="lazy" />{c.name}</button>)}
      </div>
    </section>
  );
}
