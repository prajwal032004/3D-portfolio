import type { Pen } from "@/data/pens";

const mix = (hex: string, t: number) => {
  const n = parseInt(hex.slice(1), 16), to = t > 0 ? 255 : 0, k = Math.abs(t);
  return `rgb(${[16, 8, 0].map((s) => Math.round(((n >> s) & 255) * (1 - k) + to * k)).join()})`;
};

/** A pen lying on its side with the tip at the left edge, drawn from the same data as the 3D pens. */
export default function PenArt({ pen, id }: { pen: Pen; id: string }) {
  const tube = (name: string, c: string, metal?: boolean) => (
    <linearGradient id={`${id}-${name}`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={mix(c, -0.45)} /><stop offset="0.16" stopColor={mix(c, metal ? 0.35 : 0.12)} /><stop offset="0.27" stopColor={mix(c, metal ? 0.82 : 0.62)} /><stop offset="0.38" stopColor={mix(c, metal ? 0.25 : 0.08)} /><stop offset="0.66" stopColor={mix(c, metal ? -0.25 : -0.12)} /><stop offset="0.86" stopColor={mix(c, -0.6)} /><stop offset="1" stopColor={mix(c, metal ? 0.05 : -0.35)} />
    </linearGradient>
  );
  const b = `url(#${id}-b)`, t = `url(#${id}-t)`;
  return (
    <svg viewBox="0 0 420 40" aria-hidden>
      <defs>{tube("b", pen.body, pen.metal)}{tube("t", pen.trim, true)}</defs>
      <path d="M0 20 13 17.4v5.2Z" fill={t} />
      <path d="M12 16.6 44 11v18L12 23.4Z" fill={t} />
      <path d="M44 10.4C92 6.6 130 5.4 176 5v30c-46-.4-84-1.6-132-5.4Z" fill={b} />
      <rect x="176" y="3.6" width="12" height="32.8" rx="1.5" fill={t} />
      <rect x="182" y="3.6" width="1.4" height="32.8" fill="rgba(0,0,0,.35)" />
      <path d="M188 4.4h190c12 .6 18 4 18 15.600s-6 15-18 15.600H188Z" fill={b} />
      <path d="M386 5.600c12 1.400 22 5 22 14.400s-10 13-22 14.400Z" fill={t} />
      {/* arrow clip */}
      <path d="M392 12.500 258 13.600 236 17.200l-12-1.600 7 4.400-7 4.400 12-1.600 22 3.600 134 1.100Z" fill={t} />
      <path d="M392 26.400 258 25.400 236 22l22 4.400 134 1.600Z" fill="rgba(0,0,0,.35)" />
    </svg>
  );
}
