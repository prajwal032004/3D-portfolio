"use client";
import { useRef } from "react";
import type { CarId } from "@/data/cars";
import type { Brand, ShelfCar } from "@/data/profile";

export default function ShowroomCard({ brand, onStep, onClose, onCar }: { brand: Brand | null; onStep: (d: number) => void; onClose: () => void; onCar?: (id: CarId, paint?: string) => void }) {
  const last = useRef<Brand | null>(null);
  if (brand) last.current = brand; // keeps its text while it fades out
  const b = brand ?? last.current;
  const open = (c: ShelfCar) => onCar && !c.m.startsWith("rally_") ? <button onClick={() => onCar(c.m as CarId, c.c)}>{c.n}</button> : c.n;
  return (
    <div className="wallcard" hidden={!brand}>
      {b && (<>
        <h3 style={{ fontStyle: b.italic ? "italic" : undefined }}>{b.name}</h3>
        <p>{b.note}</p>
        <ul className="six">{b.cars.map((c, i) => <li key={i}>{open(c)}</li>)}</ul>
        <div className="row"><button className="btn" onClick={() => onStep(-1)}>Previous</button><button className="btn" onClick={() => onStep(1)}>Next</button><button className="btn" onClick={onClose}>Whole wall</button></div>
      </>)}
    </div>
  );
}
