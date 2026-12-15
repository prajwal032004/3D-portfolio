// Reads handwriting on the visitor's own device. No service, no upload.
// A small neural network (trained on EMNIST, weights in /public/ink.bin) looks at one character at a time;
// the code around it splits strokes into lines, characters and words, then uses letter pairs to settle look-alikes.

export type Pt = [x: number, y: number, w: number];
export type Stroke = { p: Pt[]; pen: number };
export type Mode = "auto" | "letters" | "numbers";
type Layer = { type: "conv" | "dense"; shape: number[]; w: Float32Array; b: Float32Array };
type Net = { layers: Layer[]; pairs: number[] };

let net: Promise<Net> | null = null;
export function loadNet() {
  net ??= (async () => {
    const [bin, meta] = await Promise.all([fetch("/ink.bin").then((r) => r.arrayBuffer()), fetch("/ink.json").then((r) => r.json())]);
    const bytes = new Int8Array(bin);
    let o = 0;
    const layers = (meta.layers as { type: "conv" | "dense"; shape: number[]; scale: number; bias: number[] }[]).map((l) => {
      const n = l.shape.reduce((a, b) => a * b, 1), w = new Float32Array(n);
      for (let i = 0; i < n; i++) w[i] = bytes[o + i] * l.scale;
      o += n;
      return { type: l.type, shape: l.shape, w, b: Float32Array.from(l.bias) };
    });
    return { layers, pairs: meta.pairs as number[] };
  })();
  net.catch(() => (net = null));
  return net;
}

/** 28 x 28 image in, log-probabilities of 0-9 then A-Z out. */
export function classify({ layers }: Net, img: Float32Array): Float32Array {
  let x = img, size = 28, conv = 0;
  layers.forEach((l, li) => {
    if (l.type === "conv") {
      const [, , ci, co] = l.shape, out = new Float32Array(size * size * co);
      for (let y = 0; y < size; y++) for (let c = 0; c < size; c++) {
        const at = (y * size + c) * co;
        for (let k = 0; k < co; k++) out[at + k] = l.b[k];
        for (let dy = 0; dy < 3; dy++) {
          const yy = y + dy - 1;
          if (yy < 0 || yy >= size) continue;
          for (let dx = 0; dx < 3; dx++) {
            const xx = c + dx - 1;
            if (xx < 0 || xx >= size) continue;
            const from = (yy * size + xx) * ci, wi = (dy * 3 + dx) * ci * co;
            for (let i = 0; i < ci; i++) {
              const v = x[from + i];
              if (v === 0) continue;
              for (let k = 0, w = wi + i * co; k < co; k++) out[at + k] += v * l.w[w + k];
            }
          }
        }
        for (let k = 0; k < co; k++) if (out[at + k] < 0) out[at + k] = 0;
      }
      x = out;
      if (++conv % 2 === 0) { // 2 x 2 max pool after every second convolution
        const h = size >> 1, p = new Float32Array(h * h * co);
        for (let y = 0; y < h; y++) for (let c = 0; c < h; c++) for (let k = 0; k < co; k++) {
          const a = (y * 2 * size + c * 2) * co + k, b = a + size * co;
          p[(y * h + c) * co + k] = Math.max(x[a], x[a + co], x[b], x[b + co]);
        }
        x = p;
        size = h;
      }
    } else {
      const [ni, no] = l.shape, out = Float32Array.from(l.b);
      for (let i = 0; i < ni; i++) { const v = x[i]; if (v) for (let k = 0; k < no; k++) out[k] += v * l.w[i * no + k]; }
      if (li < layers.length - 1) for (let k = 0; k < no; k++) if (out[k] < 0) out[k] = 0;
      x = out;
    }
  });
  const m = Math.max(...x), s = Math.log(x.reduce((a, v) => a + Math.exp(v - m), 0)) + m;
  return x.map((v) => v - s);
}

type Box = { x0: number; x1: number; y0: number; y1: number };
const boxOf = (ss: Stroke[]): Box => {
  const b = { x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9 };
  ss.forEach((s) => s.p.forEach(([x, y]) => { b.x0 = Math.min(b.x0, x); b.x1 = Math.max(b.x1, x); b.y0 = Math.min(b.y0, y); b.y1 = Math.max(b.y1, y); }));
  return b;
};

let big: CanvasRenderingContext2D | null = null, small: CanvasRenderingContext2D | null = null;
/** Draws one character the way the training images look: centred, 20 px tall, slightly soft, x and y swapped. */
export function raster(ss: Stroke[]): Float32Array {
  const make = (n: number) => { const c = document.createElement("canvas"); c.width = c.height = n; return c.getContext("2d", { willReadFrequently: true })!; };
  big ??= make(112);
  small ??= make(28);
  const b = boxOf(ss), k = 78 / Math.max(b.x1 - b.x0, b.y1 - b.y0, 1), cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2;
  big.fillStyle = "#000";
  big.fillRect(0, 0, 112, 112);
  big.strokeStyle = "#fff";
  big.lineWidth = 10.5;
  big.lineCap = big.lineJoin = "round";
  for (const s of ss) {
    big.beginPath();
    s.p.forEach(([x, y], i) => { const u = 56 + (y - cy) * k, v = 56 + (x - cx) * k; if (i) big!.lineTo(u, v); else { big!.moveTo(u, v); big!.lineTo(u + 0.1, v); } });
    big.stroke();
  }
  small.imageSmoothingEnabled = true;
  small.imageSmoothingQuality = "high";
  small.drawImage(big.canvas, 0, 0, 28, 28);
  const d = small.getImageData(0, 0, 28, 28).data, out = new Float32Array(784);
  for (let i = 0; i < 784; i++) out[i] = Math.min(1, (d[i * 4] / 255) * 1.06);
  return out;
}

function lines(strokes: Stroke[]) {
  const out: { ss: Stroke[]; b: Box }[] = [];
  const all = strokes.map((s) => ({ s, b: boxOf([s]) })).sort((a, b) => b.b.y1 - b.b.y0 - (a.b.y1 - a.b.y0));
  for (const { s, b } of all) {
    const h = b.y1 - b.y0;
    let best: (typeof out)[number] | null = null, score = 0.3;
    for (const l of out) {
      const lh = l.b.y1 - l.b.y0, over = Math.min(b.y1, l.b.y1) - Math.max(b.y0, l.b.y0);
      // a dot or a dash may float a little above or below its line
      const v = h < lh * 0.3 ? 1 + over / lh - (over < -0.45 * lh ? 9 : 0) : over / Math.max(1, Math.min(h, lh));
      if (v > score) { score = v; best = l; }
    }
    if (best) { best.ss.push(s); best.b = boxOf(best.ss); } else out.push({ ss: [s], b });
  }
  return out.sort((a, b) => a.b.y0 + a.b.y1 - b.b.y0 - b.b.y1);
}

const memo = new WeakMap<Stroke, Map<string, Float32Array>>();
const ids = new WeakMap<Stroke, number>();
let nextId = 1;
function look(n: Net, ss: Stroke[]) {
  const key = ss.map((s) => { if (!ids.has(s)) ids.set(s, nextId++); return ids.get(s); }).sort().join();
  let m = memo.get(ss[0]);
  if (!m) memo.set(ss[0], (m = new Map()));
  let v = m.get(key);
  if (!v) m.set(key, (v = classify(n, raster(ss))));
  return v;
}

const top = (v: Float32Array, a: number, b: number) => { let k = a; for (let i = a; i < b; i++) if (v[i] > v[k]) k = i; return k; };

/** Splits one line into characters: overlapping strokes belong together, and the network decides the close calls. */
function characters(n: Net, ss: Stroke[], h: number) {
  const parts: { ss: Stroke[]; b: Box }[] = [];
  for (const s of [...ss].sort((a, b) => boxOf([a]).x0 - boxOf([b]).x0)) {
    const b = boxOf([s]), hit = parts.filter((p) => {
      const over = Math.min(b.x1, p.b.x1) - Math.max(b.x0, p.b.x0), w = Math.min(b.x1 - b.x0, p.b.x1 - p.b.x0);
      return over >= Math.max(0, w * 0.45) && (over > 0 || w < h * 0.05);
    });
    const merged = [...hit.flatMap((p) => p.ss), s];
    hit.forEach((p) => parts.splice(parts.indexOf(p), 1));
    parts.push({ ss: merged, b: boxOf(merged) });
  }
  parts.sort((a, b) => a.b.x0 + a.b.x1 - b.b.x0 - b.b.x1);
  type Cell = { ss: Stroke[]; b: Box; v: Float32Array };
  const best: { s: number; from: number; c: Cell | null }[] = [{ s: 0, from: 0, c: null }];
  for (let j = 1; j <= parts.length; j++) {
    best[j] = { s: -Infinity, from: 0, c: null };
    for (let i = j - 1; i >= Math.max(0, j - 4); i--) {
      const run = parts.slice(i, j);
      if (run.length > 1 && run.some((p, k) => k && p.b.x0 - run[k - 1].b.x1 > h * 0.14)) break;
      const all = run.flatMap((p) => p.ss), b = boxOf(all);
      if (run.length > 1 && b.x1 - b.x0 > h * 1.5) break;
      const v = look(n, all), wide = run.slice(1).reduce((a, p, k) => a + Math.max(0, p.b.x0 - run[k].b.x1), 0) / h;
      const s = best[i].s + Math.max(...v) * run.length - wide * 5 - 0.25;
      if (s > best[j].s) best[j] = { s, from: i, c: { ss: all, b, v } };
    }
  }
  const out: Cell[] = [];
  for (let j = parts.length; j > 0; j = best[j].from) out.unshift(best[j].c!);
  return out;
}

/** The most likely spelling, weighing what each letter looks like against which letters usually follow each other. */
function spell(n: Net, vs: Float32Array[]) {
  const W = 0.5, S = 26;
  let score = Array.from({ length: 26 }, (_, i) => vs[0][10 + i] + W * n.pairs[S * 27 + i]);
  const back: number[][] = [];
  for (const v of vs.slice(1)) {
    const b: number[] = [], next = Array.from({ length: 26 }, (_, i) => {
      let k = 0, m = -Infinity;
      for (let j = 0; j < 26; j++) { const s = score[j] + W * n.pairs[j * 27 + i]; if (s > m) { m = s; k = j; } }
      b.push(k);
      return m + v[10 + i];
    });
    back.push(b);
    score = next;
  }
  let k = score.indexOf(Math.max(...score.map((s, i) => (score[i] = s + W * n.pairs[i * 27 + S]))));
  const out = [k];
  for (const b of back.reverse()) out.unshift((k = b[k]));
  return out.map((i) => String.fromCharCode(65 + i)).join("");
}

export async function read(strokes: Stroke[], mode: Mode = "auto"): Promise<string> {
  const ss = strokes.filter((s) => s.p.length);
  if (!ss.length) return "";
  const n = await loadNet();
  return lines(ss).map(({ ss: l, b }) => {
    const h = Math.max(b.y1 - b.y0, 20), cs = characters(n, l, h);
    const gaps = cs.slice(1).map((c, i) => c.b.x0 - cs[i].b.x1), mid = [...gaps].sort((a, b) => a - b)[gaps.length >> 1] ?? 0;
    const words: (typeof cs)[] = [[]];
    cs.forEach((c, i) => { if (i && gaps[i - 1] > Math.max(h * 0.42, gaps.length > 2 ? mid * 1.9 : 0)) words.push([]); words[words.length - 1].push(c); });
    return words.map((w) => {
      const vs = w.map((c) => c.v), sum = (a: number, z: number) => vs.reduce((t, v) => t + v[top(v, a, z)], 0);
      const L = sum(10, 36), D = sum(0, 10), M = sum(0, 36);
      const kind = mode === "letters" ? "L" : mode === "numbers" ? "D" : M - 2.2 > Math.max(L, D) ? "M" : L + (vs.length > 1 ? 0.8 : 0) >= D ? "L" : "D";
      if (kind === "L") return spell(n, vs);
      return vs.map((v) => { const k = top(v, 0, kind === "D" ? 10 : 36); return k < 10 ? String(k) : String.fromCharCode(55 + k); }).join("");
    }).join(" ");
  }).join("\n");
}
