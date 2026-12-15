"use client";
import { useProgress } from "@react-three/drei";

export default function LoadNote() {
  const { progress, active } = useProgress();
  return <p className="loadnote" style={{ opacity: active && progress < 40 ? 1 : 0 }} aria-hidden><b>{Math.round(progress)}%</b>Rolling the car out</p>;
}
