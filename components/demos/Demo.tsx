"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Project } from "@/data/profile";

const COLS = [60, 200, 360, 520, 690, 850, 940], ROWS = [50, 160, 270, 390, 490];
type Pt = { x: number; y: number };
const snap = (v: number, a: number[]) => a.reduce((b, c) => (Math.abs(c - v) < Math.abs(b - v) ? c : b));
const route = (a: Pt, b: Pt): Pt[] => [a, { x: b.x, y: a.y }, b];
const len = (r: Pt[]) => r.slice(1).reduce((s, p, i) => s + Math.hypot(p.x - r[i].x, p.y - r[i].y), 0);

function Dispatch() {
  const [units, setUnits] = useState<Pt[]>([{ x: 60, y: 160 }, { x: 520, y: 490 }, { x: 850, y: 50 }]);
  const [sos, setSos] = useState<Pt>({ x: 360, y: 270 });
  const [busy, setBusy] = useState(false);
  const dot = useRef<SVGGElement>(null);
  const raf = useRef(0);
  const best = useMemo(() => units.map((u, i) => ({ i, r: route(u, sos), d: len(route(u, sos)) })).sort((a, b) => a.d - b.d)[0], [units, sos]);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const place = (e: React.MouseEvent<SVGSVGElement>) => {
    if (busy) return;
    const b = e.currentTarget.getBoundingClientRect();
    setSos({ x: snap(((e.clientX - b.left) / b.width) * 1000, COLS), y: snap(((e.clientY - b.top) / b.height) * 540, ROWS) });
  };
  const go = () => {
    setBusy(true);
    const t0 = performance.now(), { r, d, i } = best, ms = Math.max(600, d * 3.2);
    const step = (t: number) => {
      let k = Math.min(1, Math.max(0, t - t0) / ms) * d, p = r[0];
      for (let s = 1; s < r.length; s++) {
        const l = Math.hypot(r[s].x - r[s - 1].x, r[s].y - r[s - 1].y);
        if (k <= l) { const f = l ? k / l : 1; p = { x: r[s - 1].x + (r[s].x - r[s - 1].x) * f, y: r[s - 1].y + (r[s].y - r[s - 1].y) * f }; break; }
        k -= l;
        p = r[s];
      }
      dot.current?.setAttribute("transform", `translate(${p.x} ${p.y})`);
      if (t - t0 < ms) raf.current = requestAnimationFrame(step);
      else { setUnits((u) => u.map((x, j) => (j === i ? r[2] : x))); setBusy(false); }
    };
    raf.current = requestAnimationFrame(step);
  };
  return (
    <>
      <div className="demo">
        <div className="demo__bar">
          <p aria-live="polite">{busy ? `Ambulance ${best.i + 1} is on the way` : best.d === 0 ? `Ambulance ${best.i + 1} has arrived. Click the map to send a new SOS.` : `Nearest: ambulance ${best.i + 1}. Click the map to move the SOS.`}</p>
          <button className="btn btn--main" onClick={go} disabled={busy || best.d === 0}>Dispatch</button>
        </div>
        <svg viewBox="0 0 1000 540" onClick={place} role="img" aria-label="City map with three ambulances and one SOS point">
          <rect width="1000" height="540" fill="#0a0c11" />
          {COLS.slice(1).map((x, i) => ROWS.slice(1).map((y, j) => <rect key={`${x}-${y}`} x={COLS[i] + 14} y={ROWS[j] + 14} width={x - COLS[i] - 28} height={y - ROWS[j] - 28} rx="4" fill={(i * 3 + j) % 7 === 2 ? "#11221a" : "#141821"} />))}
          <polyline points={best.r.map((p) => `${p.x},${p.y}`).join(" ")} fill="none" stroke="#ff5a1f" strokeWidth="5" strokeLinejoin="round" strokeDasharray="2 12" strokeLinecap="round" />
          {units.map((u, i) => (
            <g key={i} ref={i === best.i ? dot : undefined} transform={`translate(${u.x} ${u.y})`}>
              <circle r="20" fill={i === best.i ? "#f3f2ee" : "#4a4f5c"} /><path d="M-9 0H9M0-9V9" stroke={i === best.i ? "#c8102e" : "#0a0c11"} strokeWidth="5" /><text y="40" textAnchor="middle" fill="#a0a3ad" fontSize="17">{i + 1}</text>
            </g>
          ))}
          <g transform={`translate(${sos.x} ${sos.y})`}><circle r="12" fill="none" stroke="#ff5a1f" strokeWidth="3"><animate attributeName="r" values="12;38" dur="1.5s" repeatCount="indefinite" /><animate attributeName="opacity" values="1;0" dur="1.5s" repeatCount="indefinite" /></circle><circle r="9" fill="#ff5a1f" /></g>
        </svg>
      </div>
      <p className="demo__note">A simplified illustration of nearest-ambulance dispatch, running in your browser.</p>
    </>
  );
}

const SAMPLES = ["https://www.wikipedia.org", "http://192.168.10.4/secure-login/verify", "https://paypa1-account-update.support-center.example/login?id=8841"];
function checks(raw: string) {
  let u: URL;
  try { u = new URL(/^[a-z]+:\/\//i.test(raw) ? raw : `http://${raw}`); } catch { return null; }
  const h = u.hostname, ip = /^\d+(\.\d+){3}$/.test(h);
  return [
    { t: "Encrypted (https)", bad: u.protocol !== "https:", w: 2 },
    { t: "Uses a name, not an IP address", bad: ip, w: 4 },
    { t: "Reasonable length", bad: raw.length > 75, w: 1 },
    { t: "Few subdomains", bad: !ip && h.split(".").length > 3, w: 2 },
    { t: "No hyphen chains", bad: (h.match(/-/g) ?? []).length >= 2, w: 2 },
    { t: "No digits standing in for letters", bad: /[a-z][013457][a-z]|[a-z][01](?=-|\.|$)/i.test(h), w: 3 },
    { t: "No urgent account words", bad: /(login|verify|secure|update|confirm|account|bank|signin)/i.test(u.href), w: 2 },
    { t: "No @ in the address", bad: raw.includes("@"), w: 3 },
  ];
}
function Links() {
  const [v, setV] = useState(SAMPLES[2]);
  const c = checks(v.trim());
  const score = c ? Math.min(1, c.reduce((s, x) => s + (x.bad ? x.w : 0), 0) / 9) : 0;
  const [word, col] = !c ? ["Not a link", "#a0a3ad"] : score < 0.2 ? ["No red flags", "#74d68c"] : score < 0.5 ? ["Be careful", "#f0b429"] : ["Looks fake", "#ff7d61"];
  return (
    <>
      <div className="demo linkform">
        <label htmlFor="u">Paste any link. Nothing is opened or sent anywhere.</label>
        <input id="u" value={v} onChange={(e) => setV(e.target.value)} spellCheck={false} autoComplete="off" />
        <div className="row">{SAMPLES.map((s, i) => <button key={s} className="btn" onClick={() => setV(s)}>{["Safe example", "IP address", "Lookalike"][i]}</button>)}</div>
        <strong className="verdict" aria-live="polite" style={{ color: col }}>{word}</strong>
        <div className="meter"><i style={{ transform: `scaleX(${Math.max(0.03, score)})`, background: col }} /></div>
        {c && <ul className="checks">{c.map((x) => <li key={x.t} className={x.bad ? "bad" : ""}>{x.t}<b>{x.bad ? "No" : "Yes"}</b></li>)}</ul>}
      </div>
      <p className="demo__note">This page uses simple rules to show the kind of URL features involved. The project itself uses machine learning in Python.</p>
    </>
  );
}

function Responsive() {
  const [w, setW] = useState(1100);
  return (
    <>
      <div className="demo">
        <div className="demo__bar"><p>Switch the screen and watch the layout adapt</p><div className="seg">{([["Desktop", 1100], ["Tablet", 640], ["Phone", 330]] as const).map(([n, x]) => <button key={n} aria-pressed={w === x} onClick={() => setW(x)}>{n}</button>)}</div></div>
        <div className="resp"><div className="resp__frame" style={{ maxWidth: w }}><div className="resp__in"><div className="big">Rotaract Club of Bangalore Udyog</div><div>Achievements</div><div>Projects</div><div>Members</div><div>Contact</div></div></div></div>
      </div>
      <p className="demo__note">A wireframe of the site&apos;s sections, not a screenshot.</p>
    </>
  );
}

const STOCK = [["Novels", "books", "#7b1e2b", 290], ["Textbooks", "books", "#1c3f5f", 310], ["Notebooks", "stationery", "#8a650a", 220], ["Biographies", "books", "#2c4a34", 280], ["Pens", "stationery", "#24262d", 190], ["Comics", "books", "#a8441a", 250], ["Sketchbooks", "stationery", "#5c4a7d", 270], ["History", "books", "#5a3a20", 300], ["Planners", "stationery", "#19605f", 230]] as const;
function Shelf() {
  const [cat, setCat] = useState("all");
  const [pick, setPick] = useState<string | null>(null);
  const q = pick ? `SELECT * FROM products\nWHERE category = '${pick.toLowerCase()}';` : cat === "all" ? "SELECT * FROM products;\n " : `SELECT * FROM products\nWHERE department = '${cat}';`;
  return (
    <>
      <div className="demo">
        <div className="demo__bar"><p>Browse the shelf and see the query behind it</p><div className="seg">{["all", "books", "stationery"].map((c) => <button key={c} aria-pressed={cat === c} onClick={() => { setCat(c); setPick(null); }}>{c[0].toUpperCase() + c.slice(1)}</button>)}</div></div>
        <div className="shelf">{STOCK.map(([n, c, col, h]) => <button key={n} className={cat === "all" || cat === c ? "" : "off"} aria-label={n} aria-pressed={pick === n} onClick={() => { setPick(n); if (cat !== "all" && cat !== c) setCat("all"); }} style={{ background: col, height: h }}>{n}</button>)}</div>
        <pre className="query">{q}</pre>
      </div>
      <p className="demo__note">An illustration with sample categories, not the project&apos;s live data.</p>
    </>
  );
}

export default function Demo({ kind }: { kind: Project["demo"] }) {
  return kind === "dispatch" ? <Dispatch /> : kind === "links" ? <Links /> : kind === "responsive" ? <Responsive /> : <Shelf />;
}
