"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { PENS } from "@/data/pens";
import { useNearView } from "@/lib/hooks";
import { loadNet, read, type Mode, type Pt, type Stroke } from "@/lib/ink";
import PenArt from "./PenArt";

const W = 1000; // strokes are stored on a sheet 1000 units wide, so they survive a resize
const MODES: [Mode, string][] = [["auto", "Letters and numbers"], ["letters", "Letters only"], ["numbers", "Numbers only"]];

/** Pick a pen, write on the sheet, read it back as text. Everything happens on this device. */
export default function WritingDesk() {
  const { ref, mounted } = useNearView<HTMLElement>("600px");
  const cv = useRef<HTMLCanvasElement>(null), cursor = useRef<HTMLDivElement>(null);
  const strokes = useRef<Stroke[]>([]), live = useRef<Stroke | null>(null), timer = useRef(0), turn = useRef(0);
  const [pen, setPen] = useState(0), penNow = useRef(0);
  const [mode, setMode] = useState<Mode>("auto"), modeNow = useRef<Mode>("auto");
  const [text, setText] = useState(""), textNow = useRef("");
  const [busy, setBusy] = useState(false), [failed, setFailed] = useState(false), [copied, setCopied] = useState(false), [empty, setEmpty] = useState(true);
  penNow.current = pen;
  modeNow.current = mode;
  textNow.current = text;

  useEffect(() => { if (mounted) loadNet().catch(() => {}); }, [mounted]);

  const run = useCallback(async () => {
    const id = ++turn.current;
    if (!strokes.current.length) { setText(""); setBusy(false); return; }
    try {
      const t = await read(strokes.current, modeNow.current);
      if (id === turn.current) { setText(t); setFailed(false); setBusy(false); }
    } catch { if (id === turn.current) { setFailed(true); setBusy(false); } }
  }, []);
  const later = useCallback((ms = 420) => { clearTimeout(timer.current); setBusy(strokes.current.length > 0); timer.current = window.setTimeout(run, ms); }, [run]);

  // ink -----------------------------------------------------------------
  const segment = (g: CanvasRenderingContext2D, s: Stroke, i: number) => {
    const p = s.p, a = p[Math.max(0, i - 2)], b = p[i - 1], c = p[i], { ink } = PENS[s.pen];
    g.strokeStyle = g.fillStyle = ink;
    if (!b) { g.beginPath(); g.arc(c[0], c[1], c[2] * 0.62, 0, 7); g.fill(); return; }
    g.lineWidth = (b[2] + c[2]) / 2;
    g.beginPath();
    g.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    g.quadraticCurveTo(b[0], b[1], (b[0] + c[0]) / 2, (b[1] + c[1]) / 2);
    g.stroke();
  };
  const tail = (g: CanvasRenderingContext2D, s: Stroke) => { const n = s.p.length; if (n < 2) return; const b = s.p[n - 2], c = s.p[n - 1]; g.strokeStyle = PENS[s.pen].ink; g.lineWidth = c[2]; g.beginPath(); g.moveTo((b[0] + c[0]) / 2, (b[1] + c[1]) / 2); g.lineTo(c[0], c[1]); g.stroke(); };
  const redraw = useCallback(() => {
    const c = cv.current;
    if (!c) return;
    const d = Math.min(devicePixelRatio, 2), g = c.getContext("2d")!;
    c.width = c.clientWidth * d;
    c.height = c.clientHeight * d;
    g.setTransform(c.width / W, 0, 0, c.width / W, 0, 0);
    g.lineCap = g.lineJoin = "round";
    strokes.current.forEach((s) => { s.p.forEach((_, i) => segment(g, s, i)); tail(g, s); });
  }, []);
  useEffect(() => {
    redraw();
    const ro = new ResizeObserver(redraw);
    ro.observe(cv.current!);
    return () => ro.disconnect();
  }, [redraw]);

  const undo = useCallback(() => { strokes.current.pop(); setEmpty(!strokes.current.length); redraw(); later(60); }, [redraw, later]);
  const clear = useCallback(() => { strokes.current = []; live.current = null; setEmpty(true); setBusy(false); turn.current++; clearTimeout(timer.current); setText(""); redraw(); }, [redraw]);
  const copy = useCallback(() => { if (textNow.current) navigator.clipboard?.writeText(textNow.current).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1800); }); }, []);

  // the sheet listens directly: pointer events through React would drop the in-between points
  useEffect(() => {
    const c = cv.current!, tip = cursor.current!;
    let last = 0, ox = 0, oy = 0, lw = 0;
    const pos = (e: PointerEvent) => { const r = c.getBoundingClientRect(), k = W / r.width; return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; };
    const hold = (e: PointerEvent, down = false) => {
      if (e.pointerType !== "mouse") { tip.style.opacity = "0"; return; }
      const r = c.parentElement!.getBoundingClientRect();
      tip.style.opacity = "1";
      tip.style.transform = `translate(${e.clientX - r.left}px, ${e.clientY - r.top}px) rotate(${down ? -49 : -54}deg) translate(${down ? 0 : 5}px, -50%)`;
    };
    const add = (e: PointerEvent) => {
      const s = live.current!, [x, y] = pos(e), dt = Math.max(1, e.timeStamp - last), d = Math.hypot(x - ox, y - oy);
      if (s.p.length && d < 1.1) return;
      const nib = PENS[s.pen].nib, unit = W / c.clientWidth, v = d / unit / dt; // px per ms
      const press = e.pointerType === "pen" && e.pressure ? 0.55 + e.pressure * 0.95 : 1.22 - Math.min(0.55, v * 0.28);
      const want = nib * press * Math.max(1, unit * 0.75);
      lw = s.p.length ? lw + (want - lw) * 0.35 : want;
      s.p.push([x, y, lw] as Pt);
      segment(c.getContext("2d")!, s, s.p.length - 1);
      ox = x; oy = y; last = e.timeStamp;
    };
    const down = (e: PointerEvent) => {
      if (e.button || !e.isPrimary) return;
      e.preventDefault();
      c.setPointerCapture(e.pointerId);
      clearTimeout(timer.current);
      live.current = { p: [], pen: penNow.current };
      last = e.timeStamp;
      add(e);
      hold(e, true);
      setEmpty(false);
    };
    const move = (e: PointerEvent) => {
      hold(e, !!live.current);
      if (!live.current || !e.isPrimary) return;
      const all = e.getCoalescedEvents?.() ?? [];
      (all.length ? all : [e]).forEach(add);
    };
    const up = (e: PointerEvent) => {
      const s = live.current;
      if (!s || !e.isPrimary) return;
      tail(c.getContext("2d")!, s);
      strokes.current.push(s);
      live.current = null;
      hold(e);
      later();
    };
    const leave = () => { if (!live.current) tip.style.opacity = "0"; };
    c.addEventListener("pointerdown", down);
    c.addEventListener("pointermove", move);
    c.addEventListener("pointerup", up);
    c.addEventListener("pointercancel", up);
    c.addEventListener("pointerleave", leave);
    return () => { c.removeEventListener("pointerdown", down); c.removeEventListener("pointermove", move); c.removeEventListener("pointerup", up); c.removeEventListener("pointercancel", up); c.removeEventListener("pointerleave", leave); };
  }, [later]);

  useEffect(() => {
    const f = (e: Event) => { const d = (e as CustomEvent).detail; if (d === "undo") undo(); if (d === "clear") clear(); if (d === "copy") copy(); if (d === "pen") setPen((p) => (p + 1) % PENS.length); };
    const k = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== "z" || !strokes.current.length) return;
      const r = ref.current!.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) { e.preventDefault(); undo(); }
    };
    addEventListener("desk", f);
    addEventListener("keydown", k);
    return () => { removeEventListener("desk", f); removeEventListener("keydown", k); };
  }, [undo, clear, copy, ref]);
  useEffect(() => { if (strokes.current.length) later(30); }, [mode, later]);

  return (
    <section ref={ref} className="desk" aria-label="Writing desk">
      <div className="desk__top">
        <div className="tray" role="group" aria-label="Choose a pen">
          {PENS.map((p, i) => (
            <button key={p.name} aria-pressed={i === pen} onClick={() => setPen(i)}>
              <span className="tray__pen"><PenArt pen={p} id={`t${i}`} /></span>
              <span className="tray__name"><i style={{ background: p.ink }} />{p.name}</span>
            </button>
          ))}
        </div>
        <div className="sheet">
          <canvas ref={cv} role="img" aria-label="A sheet of paper. Write here with a mouse, finger or stylus." />
          {empty && <p className="sheet__hint">Write here</p>}
          <div ref={cursor} className="sheet__pen" aria-hidden><PenArt pen={PENS[pen]} id="held" /></div>
        </div>
      </div>
      <div className="typed">
        <div className="typed__bar">
          <h2>You wrote</h2>
          <div className="seg" role="group" aria-label="What to look for">{MODES.map(([m, l]) => <button key={m} aria-pressed={mode === m} onClick={() => setMode(m)}>{l}</button>)}</div>
          <div className="sheet__tools"><button onClick={undo} disabled={empty}>Undo</button><button onClick={clear} disabled={empty}>Clean sheet</button></div>
          <button className="btn btn--main" disabled={!text} onClick={copy}>{copied ? "Copied" : "Copy text"}</button>
        </div>
        <output className={busy ? "is-busy" : ""} aria-live="polite">{failed ? "The reader didn't load. Check your connection and write one more letter." : text || <em>Print your letters one at a time, like HELLO or 2026.</em>}</output>
        <p className="typed__note">It reads separate letters and numbers, not joined-up writing. Your writing stays on this device.</p>
      </div>
    </section>
  );
}
