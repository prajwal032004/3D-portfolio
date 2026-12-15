"use client";
/* eslint-disable @next/next/no-img-element */
import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Engine } from "@/lib/engine";
import { useNearView } from "@/lib/hooks";
import type { DriveInput, Phase, Ride } from "./three/DioramaDrive";

const DioramaDrive = dynamic(() => import("./three/DioramaDrive"), { ssr: false, loading: () => <p className="stage__load">Paving the parking lot</p> });

const GATES = 13;
// the same cars as RIDES in DioramaDrive, kept here so the menu needs no 3D code
const RIDES: Ride[] = [
  { id: "gt500", name: "Shelby GT500", color: "#0a3cc0", push: 14, top: 25, grip: 6.2, line: "Quick and a little sideways" },
  { id: "m2", name: "BMW M2", color: "#1f6fd6", push: 13, top: 24, grip: 8, line: "Easy to place" },
  { id: "p930", name: "930 Turbo", color: "#9c1019", push: 13.5, top: 25, grip: 5, line: "Loves to drift" },
  { id: "p1", name: "McLaren P1", color: "#ff7a00", push: 17, top: 29, grip: 8.4, line: "The fast one" },
];
const MEDALS = [{ name: "Gold", t: 34, c: "#ffc94a" }, { name: "Silver", t: 42, c: "#d5dbe6" }, { name: "Bronze", t: 54, c: "#d08a52" }];
const medalFor = (t: number) => MEDALS.find((m) => t <= m.t);
const KEYS: Record<string, keyof DriveInput> = { ArrowUp: "up", KeyW: "up", ArrowDown: "down", KeyS: "down", ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right", ShiftLeft: "boost", ShiftRight: "boost", Space: "hand" };
const HELP: [string, string][] = [["W A S D", "or arrows"], ["Space", "handbrake"], ["Shift", "nitro"], ["C", "camera"], ["R", "back to last gate"], ["H", "horn"], ["F", "full screen"], ["Esc", "menu"]];
const VIEWS = ["Close camera", "High camera", "Bonnet camera"];

export default function DriveGame() {
  const { ref, mounted, visible } = useNearView<HTMLElement>("700px");
  const input = useRef<DriveInput>({ up: false, down: false, left: false, right: false, boost: false, hand: false });
  const speed = useRef<HTMLElement>(null), nitro = useRef<HTMLElement>(null), time = useRef<HTMLElement>(null), map = useRef<HTMLCanvasElement>(null);
  const hud = useMemo(() => ({ speed, nitro, time, map }), []);
  const engine = useRef<Engine | null>(null), reset = useRef(false), sayId = useRef(0);
  const [phase, setPhase] = useState<Phase>("setup"), [count, setCount] = useState(0);
  const [mode, setMode] = useState<"race" | "free">("race"), [ride, setRide] = useState(RIDES[0]), [night, setNight] = useState(false), [view, setView] = useState(0);
  const [gate, setGate] = useState(0), [say, setSay] = useState(""), [best, setBest] = useState<number | null>(null), [last, setLast] = useState<{ t: number; pen: number; record: boolean } | null>(null);
  const [full, setFull] = useState(false), [mute, setMute] = useState(false), [lite, setLite] = useState(false);

  useEffect(() => {
    setBest(Number(localStorage.getItem("pk-lap")) || null);
    setLite(matchMedia("(hover: none), (max-width: 900px)").matches || (navigator.hardwareConcurrency ?? 8) < 5);
    const f = () => setFull(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", f);
    return () => { document.removeEventListener("fullscreenchange", f); engine.current?.close(); engine.current = null; };
  }, []);
  // a device that struggles drops shadows as well as sharpness
  const strikes = useRef(0), slow = useCallback(() => { if (++strikes.current > 1) setLite(true); }, []);
  const menu = useCallback(() => { setPhase("setup"); engine.current?.sleep(); }, []);
  useEffect(() => { if (!visible) menu(); }, [visible, menu]);
  const toggleFull = useCallback(() => { if (document.fullscreenElement) document.exitFullscreen(); else ref.current?.requestFullscreen?.().catch(() => {}); }, [ref]);
  const start = () => {
    engine.current ??= new Engine();
    engine.current.setCar(ride.id);
    engine.current.wake();
    engine.current.mute(mute);
    ref.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    (document.activeElement as HTMLElement)?.blur();
    setLast(null);
    setGate(0);
    setCount(3);
    setPhase("count");
  };
  useEffect(() => {
    if (phase !== "count") return;
    engine.current?.beep(count === 0);
    const id = setTimeout(() => (count > 1 ? setCount(count - 1) : (setCount(0), engine.current?.beep(true), setPhase("go"))), 800);
    return () => clearTimeout(id);
  }, [phase, count]);

  const tell = useCallback((t: string) => { setSay(t); clearTimeout(sayId.current); sayId.current = window.setTimeout(() => setSay(""), 1900); }, []);
  const finish = useCallback((t: number, pen: number) => {
    const old = Number(localStorage.getItem("pk-lap")) || Infinity, record = t < old;
    if (record) { localStorage.setItem("pk-lap", String(t)); setBest(t); }
    setTimeout(() => { setLast({ t, pen, record }); menu(); }, 1300);
    tell("Finish");
  }, [menu, tell]);

  const playing = phase !== "setup";
  useEffect(() => {
    if (!playing) return;
    const set = (v: boolean) => (e: KeyboardEvent) => {
      if (v && !e.repeat) {
        if (e.code === "Escape") return menu();
        if (e.code === "KeyF") return toggleFull();
        if (e.code === "KeyC") return setView((n) => (n + 1) % 3);
        if (e.code === "KeyR") { reset.current = true; return; }
        if (e.code === "KeyH") return engine.current?.horn();
      }
      const k = KEYS[e.code];
      if (!k) return;
      e.preventDefault();
      input.current[k] = v;
    };
    const release = () => (Object.keys(input.current) as (keyof DriveInput)[]).forEach((k) => (input.current[k] = false));
    const down = set(true), up = set(false);
    addEventListener("keydown", down);
    addEventListener("keyup", up);
    addEventListener("blur", release);
    return () => { removeEventListener("keydown", down); removeEventListener("keyup", up); removeEventListener("blur", release); release(); };
  }, [playing, menu, toggleFull]);

  const pad = (k: keyof DriveInput, label: string, aria: string) => (
    <button aria-label={aria} onPointerDown={(e) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); input.current[k] = true; }} onPointerUp={() => (input.current[k] = false)} onPointerCancel={() => (input.current[k] = false)}>{label}</button>
  );
  const medal = last && medalFor(last.t);
  return (
    <section ref={ref} id="drive" className={`drive ${playing ? "is-playing" : ""}`} aria-label="Driving game">
      <div className="drive__gl">{mounted && <DioramaDrive input={input} phase={phase} mode={mode} ride={ride} night={night} view={view} lite={lite} hud={hud} engine={engine} reset={reset} onGate={setGate} onFinish={finish} onSay={tell} onSlow={slow} paused={!visible} />}</div>
      {playing ? (
        <>
          <div className="hud">
            <div className="hud__speed"><b ref={speed}>0</b><span>km/h</span><div className="hud__nitro"><i ref={nitro} /></div></div>
            {mode === "race" && <div className="hud__time"><b ref={time}>0.0</b><small>{gate} of {GATES} gates{best ? `, best ${best.toFixed(1)}` : ""}</small></div>}
            {phase === "count" && <div className="hud__count" key={count}>{count}</div>}
            <p className={`hud__say ${say ? "on" : ""}`} role="status">{say}</p>
            <canvas ref={map} className="hud__map" width={420} height={278} aria-hidden />
          </div>
          <div className="pads"><div>{pad("left", "Left", "Steer left")}{pad("right", "Right", "Steer right")}</div><div>{pad("hand", "Drift", "Handbrake")}{pad("boost", "Nitro", "Nitro")}{pad("down", "Brake", "Brake or reverse")}{pad("up", "Gas", "Accelerate")}</div></div>
        </>
      ) : (
        <div className="drive__start">
          <div>
            <h2>{last ? <>{medal && <i className="medal" style={{ "--m": medal.c } as React.CSSProperties} />}{last.t.toFixed(1)} seconds</> : "Race the parking lot"}</h2>
            <p>{last ? `${medal ? `${medal.name} medal.` : `Bronze is ${MEDALS[2].t} seconds.`} ${last.record ? "That's your best lap yet." : `Your best is ${best?.toFixed(1)}.`}${last.pen ? ` ${last.pen} of those seconds were penalties for not giving way.` : ""}` : "Drive through the 13 glowing gates in order. The arrow over your car points to the next one. People are crossing, so give way or lose three seconds."}</p>
            <div className="row">
              <button className="btn btn--main" onClick={start}>{last ? "Go again" : mode === "race" ? "Start the race" : "Start driving"}</button>
              <button className="btn" onClick={toggleFull}>{full ? "Exit full screen" : "Full screen"}</button>
            </div>
          </div>
          <div className="setup">
            <div><h3>Your car</h3><div className="cars">{RIDES.map((r) => <button key={r.id} aria-pressed={r.id === ride.id} onClick={() => setRide(r)}><img src={`/cars/${r.id}.webp`} alt="" width={380} height={150} />{r.name}<small>{r.line}</small></button>)}</div></div>
            <div className="opts">
              <div role="group" aria-label="Game"><button aria-pressed={mode === "race"} onClick={() => setMode("race")}>Race the clock</button><button aria-pressed={mode === "free"} onClick={() => setMode("free")}>Free drive</button></div>
              <div role="group" aria-label="Time of day"><button aria-pressed={!night} onClick={() => setNight(false)}>Sunset</button><button aria-pressed={night} onClick={() => setNight(true)}>Night</button></div>
            </div>
            <p className="goals">{MEDALS.map((m) => <span key={m.name}><i className="medal" style={{ "--m": m.c } as React.CSSProperties} />{m.name} {m.t} s</span>)}{best && <span>Your best {best.toFixed(1)} s</span>}</p>
            <div className="keys">{HELP.map(([k, d]) => <span key={k}><kbd>{k}</kbd>{d}</span>)}</div>
          </div>
        </div>
      )}
      <div className="drive__tools">
        {playing && <button className="btn" onClick={(e) => { e.currentTarget.blur(); setView((v) => (v + 1) % 3); }} aria-label={`Change camera. Now: ${VIEWS[view]}`}>Camera</button>}
        {playing && <button className="btn" onClick={(e) => { e.currentTarget.blur(); setMute(!mute); engine.current?.mute(!mute); }}>{mute ? "Sound on" : "Sound off"}</button>}
        {playing && <button className="btn" onClick={(e) => { e.currentTarget.blur(); toggleFull(); }}>{full ? "Exit full screen" : "Full screen"}</button>}
        {playing && <button className="btn" onClick={menu}>Menu</button>}
      </div>
    </section>
  );
}
