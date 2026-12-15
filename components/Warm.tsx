"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { brands } from "@/data/profile";
import type { CarId } from "@/data/cars";

const run = async (steps: (() => unknown)[]) => { for (const s of steps) { await s(); await new Promise((r) => setTimeout(r, 60)); } };

/**
 * Fetches 3D code and models before they are needed, quietly and in order of likely use:
 * once the page has settled, and again when the pointer heads for a link that has a scene behind it.
 */
export default function Warm() {
  const path = usePathname();
  useEffect(() => {
    const net = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (net?.saveData || /2g/.test(net?.effectiveType ?? "")) return;
    let alive = true, id = 0;
    const car = async () => { const m = await import("./three/Cars"); m.preloadCar("gt500", true); m.preloadCar("gt500"); };
    const wall = async () => {
      const m = await import("./three/Cars");
      if (!alive) return;
      const ids = [...new Set(brands.flatMap((b) => b.cars.map((c) => c.m)))].filter((i) => !i.startsWith("rally_")) as CarId[];
      ids.forEach((i) => m.preloadCar(i, true));
      m.preloadCastings();
    };
    const people = () => import("./three/DioramaDrive");
    const plan = path.startsWith("/garage") ? [wall, people] : path === "/" ? [car, wall] : [car];
    const start = () => { id = window.setTimeout(() => alive && run(plan), 700); };
    if (document.documentElement.classList.contains("loaded")) start(); else addEventListener("loader-done", start, { once: true });
    const near = (e: Event) => {
      const a = (e.target as HTMLElement).closest?.<HTMLAnchorElement>("a[href]");
      if (!a) return;
      if (a.pathname.startsWith("/garage")) run([car, wall]);
      if (a.pathname.startsWith("/projects")) import("./three/JourneyScene");
    };
    document.addEventListener("pointerover", near, { passive: true });
    return () => { alive = false; clearTimeout(id); removeEventListener("loader-done", start); document.removeEventListener("pointerover", near); };
  }, [path]);
  return null;
}
