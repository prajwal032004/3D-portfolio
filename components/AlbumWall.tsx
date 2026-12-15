"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";

type Item = { src: string; title: string; tag: string; w: number; h: number; video?: string };
const ITEMS: Item[] = [
  { src: "/album/with-the-elephant.webp", title: "A quiet moment with an elephant", tag: "Me", w: 679, h: 804 },
  { src: "/album/pinstripe-blazer.webp", title: "Pinstripes in the parking lot", tag: "Me", w: 621, h: 846 },
  { src: "/album/balancing-act.webp", title: "Balancing act in the woods", tag: "Me", w: 538, h: 723 },
  { src: "/album/seaside-straw-hat.webp", title: "Straw hat, sea breeze", tag: "Me", w: 541, h: 752 },
  { src: "/gallery/supra-1995.jpg", title: "1995 Toyota Supra in its case", tag: "Cars", w: 720, h: 1280 },
  { src: "/videos/showroom-tour.jpg", video: "/videos/showroom-tour.mp4", title: "Showroom tour", tag: "Video", w: 832, h: 464 },
  { src: "/gallery/hw-gold-vault.jpg", title: "Gold vault and red carpet", tag: "Cars", w: 720, h: 1280 },
  { src: "/gallery/plant-ladder.jpg", title: "Rope-shelf propagation", tag: "Plants", w: 720, h: 1280 },
  { src: "/gallery/brand-wall.jpg", title: "Porsche, Ferrari and Mustang", tag: "Cars", w: 960, h: 1280 },
  { src: "/gallery/hw-convertibles.jpg", title: "Convertibles on velvet", tag: "Cars", w: 720, h: 1280 },
  { src: "/videos/diorama.jpg", video: "/videos/diorama.mp4", title: "The 1:64 parking lot", tag: "Video", w: 1024, h: 576 },
  { src: "/gallery/hw-grid-1.jpg", title: "Cubby cabinet, left", tag: "Cars", w: 720, h: 1280 },
  { src: "/gallery/parker-pens.jpg", title: "The Parker collection", tag: "Pens", w: 720, h: 1280 },
  { src: "/gallery/hw-garage.jpg", title: "Two-storey garage", tag: "Cars", w: 720, h: 1280 },
  { src: "/gallery/plant-blocks.jpg", title: "Wooden block stations", tag: "Plants", w: 720, h: 1280 },
  { src: "/gallery/showroom-mclaren.jpg", title: "The stepped showroom", tag: "Cars", w: 720, h: 1280 },
  { src: "/gallery/hw-grid-2.jpg", title: "Cubby cabinet, right", tag: "Cars", w: 720, h: 1280 },
];
const TAGS = ["All", "Me", "Cars", "Plants", "Pens", "Video"];

export default function AlbumWall() {
  const [tag, setTag] = useState("All");
  const [open, setOpen] = useState<number | null>(null);
  const dlg = useRef<HTMLDialogElement>(null);
  const list = ITEMS.filter((i) => tag === "All" || i.tag === tag);
  const go = (d: number) => setOpen((o) => ((o ?? 0) + d + list.length) % list.length);
  useEffect(() => {
    const d = dlg.current!;
    if (open !== null && !d.open) d.showModal();
    if (open === null && d.open) d.close();
  }, [open]);
  useEffect(() => {
    const f = (e: Event) => { const d = (e as CustomEvent<number>).detail; if (d) setOpen((o) => (o === null ? null : (o + d + list.length) % list.length)); else setOpen(null); };
    addEventListener("album", f);
    return () => removeEventListener("album", f);
  }, [list.length]);
  const cur = open === null ? null : list[open];
  return (
    <>
      <div className="chips" style={{ marginTop: "clamp(36px, 5vw, 70px)" }}>{TAGS.map((t) => <button key={t} aria-pressed={t === tag} onClick={() => setTag(t)}>{t}</button>)}</div>
      <div className="wall">{list.map((it, i) => (
        <button key={it.src} className="shot" onClick={() => setOpen(i)}><img src={it.src} alt={it.title} width={it.w} height={it.h} loading={i < 4 ? "eager" : "lazy"} /><span>{it.title}{it.video ? " (play video)" : ""}</span></button>
      ))}</div>
      <dialog ref={dlg} className="box" aria-label="Photo viewer" data-lenis-prevent onClose={() => setOpen(null)} onClick={(e) => e.target === e.currentTarget && setOpen(null)}
        onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }}>
        {cur && (<>
          {cur.video ? <video src={cur.video} controls controlsList="nodownload" disablePictureInPicture autoPlay loop playsInline /> : <img src={cur.src} alt={cur.title} width={cur.w} height={cur.h} />}
          <div className="box__bar"><button className="btn" onClick={() => go(-1)}>Previous</button><span>{cur.title}</span><button className="btn" onClick={() => go(1)}>Next</button><button className="btn" onClick={() => setOpen(null)}>Close</button></div>
        </>)}
      </dialog>
    </>
  );
}
