"use client";
import { useEffect, useRef, useState } from "react";
import SideCar from "./SideCar";
import Skyline from "./Skyline";
import { carUrl } from "@/lib/carUrl";

const DRIVE = 3.6; // seconds the car needs to cross, when everything is already here
// What the first screen needs; the car waits for these. Sizes are only a guess until the server answers.
const FILES: [string, number][] = [["/profile.webp", 60_000], [carUrl("gt500", true), 175_000]];

/** The GT500 drives past from left to right, and its headlights switch the name on letter by letter. */
export default function Loader() {
  const root = useRef<HTMLDivElement>(null), num = useRef<HTMLSpanElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    if (html.classList.contains("loaded")) { setGone(true); return; }
    const el = root.current!, car = el.querySelector<HTMLElement>(".loader__car")!, far = el.querySelector<HTMLElement>(".loader__city")!;
    const wheels = [...el.querySelectorAll<HTMLElement>(".side__wheel")], letters = [...el.querySelectorAll<HTMLElement>(".loader__name i")];
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const got = FILES.map(() => 0), size = FILES.map(([, s]) => s), stop = new AbortController();
    let fonts = 0, ready = false, raf = 0, alive = true, p = 0, last = performance.now(), W = 0, at: number[] = [];
    const t0 = last;
    html.style.overflow = "hidden";

    FILES.forEach(async ([url], i) => {
      try {
        const r = await fetch(url, { signal: stop.signal });
        const len = Number(r.headers.get("content-length"));
        if (len && !r.headers.get("content-encoding")) size[i] = len;
        const reader = r.body!.getReader();
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          got[i] = Math.min(size[i], got[i] + value.length);
        }
      } catch { /* a missing file never blocks the page */ }
      got[i] = size[i];
    });
    const fit = () => {
      W = car.offsetWidth;
      at = letters.map((l) => { const b = l.getBoundingClientRect(); return b.left + b.width * 0.5; });
    };
    document.fonts.ready.then(() => { fonts = 1; fit(); });
    // the car sets off once its own pictures are decoded, so it never appears half drawn
    Promise.allSettled([...car.querySelectorAll("img")].map((i) => i.decode())).then(() => (ready = true));
    fit();
    addEventListener("resize", fit);

    const place = (v: number) => {
      // quick in, slower past the name, quick out
      const e = v - 0.075 * Math.sin(2 * Math.PI * v);
      const from = -W * 1.15, x = from + (innerWidth + W * 0.05 - from) * e;
      car.style.transform = `translate3d(${x}px,0,0)`;
      far.style.transform = `translate3d(${-e * 3}%,0,0)`;
      const turn = `rotate(${((x - from) / (W * 0.1384 * Math.PI)) * 360}deg)`; // a wheel is 13.84% of the car's length
      for (const w of wheels) w.style.transform = turn;
      letters.forEach((l, i) => { if (x + W * 1.04 > at[i]) l.classList.add("on"); });
    };
    const finish = () => {
      alive = false;
      try { sessionStorage.setItem("pk-loaded", "1"); } catch {}
      el.classList.add("loader--out");
      html.style.overflow = "";
      html.classList.add("loaded");
      window.dispatchEvent(new Event("loader-done"));
      setTimeout(() => setGone(true), 1000);
    };
    if (still) letters.forEach((l) => l.classList.add("on"));
    const tick = (now: number) => {
      if (!alive) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const late = now - t0 > 8000; // eight seconds at most, on any connection
      const real = late ? 1 : (got.reduce((a, b) => a + b, 0) / size.reduce((a, b) => a + b, 0)) * 0.94 + fonts * 0.06;
      if (ready || late) p = Math.min(real, p + dt / (still ? 0.8 : DRIVE)); // never shows more than has arrived
      if (!still) place(p);
      const n = String(Math.floor(p * 100 + 0.001));
      if (num.current && num.current.textContent !== n) num.current.textContent = n;
      if (p >= 0.999) return finish();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { alive = false; stop.abort(); cancelAnimationFrame(raf); removeEventListener("resize", fit); html.style.overflow = ""; };
  }, []);

  if (gone) return null;
  return (
    <div ref={root} className="loader" role="status" aria-label="Loading Pavan Kalyan's site">
      <div className="loader__in" aria-hidden>
        <i className="loader__sun" />
        <div className="loader__city"><Skyline /></div>
        <p className="loader__name">
          {["Pavan", "Kalyan"].map((w) => <span key={w}>{[...w].map((c, i) => <i key={i}>{c}</i>)}</span>)}
        </p>
        <div className="loader__road" />
        <div className="loader__car"><SideCar lights /></div>
        <p className="loader__num"><span ref={num}>0</span>%</p>
      </div>
    </div>
  );
}
