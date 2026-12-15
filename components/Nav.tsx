"use client";
/* eslint-disable @next/next/no-img-element */
import gsap from "gsap";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { education } from "@/data/profile";
import Logo from "./Logo";

const MAIN = [["/about/", "About"], ["/experience/", "Experience"], ["/projects/", "Projects"], ["/garage/", "Garage & Drive"], ["/album/", "Album"]];
type Panel = { href: string; name: string; line: string; img?: string; c: string; w: number; h?: number; car?: boolean; at?: string; art?: boolean; paper?: boolean };
// laid out like a game cover: ten picture panels, twelve columns, three rows
const PANELS: Panel[] = [
  { href: "/garage/", name: "Garage & Drive", line: "72 cars, a studio and a game", img: "/gallery/hw-garage.jpg", c: "#5a1fb0", w: 5, h: 2, at: "50% 66%" },
  { href: "/about/", name: "About", line: "Who I am", img: "/profile.webp", c: "#8fa3a4", w: 3, h: 2, at: "58% 40%" },
  { href: "/projects/", name: "Projects", line: "Four stops on one road", img: "/projects/rescuewave-1.webp", c: "#d92a25", w: 4, at: "70% 30%" },
  { href: "/resume/", name: "Résumé", line: "Read or download", img: "/resume/page-1.webp", c: "#fff", w: 2, at: "50% 0", paper: true },
  { href: "/album/", name: "Album", line: "Photos and videos", img: "/album/with-the-elephant.webp", c: "#1c4a3a", w: 2, at: "50% 30%" },
  { href: "/", name: "Home", line: "Start here", img: "/cars/gt500.webp", c: "linear-gradient(120deg,#2654ff,#12108a)", w: 3, car: true },
  { href: "/experience/", name: "Experience", line: "Internships, degrees, skills", c: "linear-gradient(120deg,#e2208c,#6b1a9a)", w: 3, art: true },
  { href: "/plants/", name: "Plants", line: "Roots in glass", img: "/gallery/plant-blocks.jpg", c: "#2f5c3b", w: 2 },
  { href: "/pens/", name: "Pens", line: "Pick one up and write", img: "/gallery/parker-pens.jpg", c: "#7a5a1a", w: 2 },
  { href: "/contact/", name: "Contact", line: "Say hello", img: "/album/pinstripe-blazer.webp", c: "#6d6a66", w: 2, at: "50% 14%" },
];

export default function Nav() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState(false); // menu pictures load the first time it opens
  const pill = useRef<HTMLSpanElement>(null), links = useRef<HTMLElement>(null);

  useEffect(() => { setOpen(false); }, [path]);
  const move = (el: Element | null) => {
    if (!pill.current) return;
    if (!el) { gsap.to(pill.current, { opacity: 0, duration: 0.25 }); return; }
    const a = el as HTMLElement;
    gsap.to(pill.current, { x: a.offsetLeft, width: a.offsetWidth, opacity: 1, duration: 0.45, ease: "power3.out" });
  };
  const home = () => move(links.current?.querySelector('[aria-current="page"]') ?? null);
  useEffect(() => { home(); document.fonts.ready.then(home); addEventListener("resize", home); return () => removeEventListener("resize", home); }, [path]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!open) return;
    setSeen(true);
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.body.style.overflow = "hidden";
    addEventListener("keydown", k);
    const tw = gsap.from(".mp", { y: () => gsap.utils.random(50, 130), scale: 0.92, autoAlpha: 0, duration: 0.75, stagger: { each: 0.035, from: "random" }, ease: "power4.out", clearProps: "transform,opacity,visibility" });
    return () => { tw.progress(1); document.body.style.overflow = ""; removeEventListener("keydown", k); };
  }, [open]);

  return (
    <>
      <header className="nav">
        <Link href="/" className="nav__logo" aria-label="Pavan Kalyan, home">
          <Logo />
          Pavan Kalyan
        </Link>
        <nav ref={links} className="nav__links" aria-label="Main" onMouseLeave={home}>
          <span ref={pill} className="nav__pill" aria-hidden />
          {MAIN.map(([h, l]) => <Link key={h} href={h} aria-current={path.startsWith(h) ? "page" : undefined} onMouseEnter={(e) => move(e.currentTarget)}>{l}</Link>)}
        </nav>
        <Link href="/resume/" className="nav__cta">Résumé</Link>
        <button className="nav__btn" aria-expanded={open} aria-controls="menu" onClick={() => setOpen((o) => !o)}>{open ? "Close" : "Menu"}<i aria-hidden /></button>
        <span className="nav__bar" aria-hidden />
      </header>
      <div id="menu" className={`menu ${open ? "is-open" : ""}`} data-lenis-prevent inert={!open}>
        <nav className="menu__grid" aria-label="All pages">
          {PANELS.map((p) => (
            <Link key={p.href} href={p.href} onClick={() => setOpen(false)} className={`mp ${p.h ? "mp--big" : ""} ${p.paper ? "mp--paper" : ""}`} aria-current={p.href === path ? "page" : undefined} style={{ "--c": p.c, "--w": p.w, "--h": p.h, "--at": p.at } as React.CSSProperties}>
              {p.art && <ul className="mp__art" aria-hidden>{education.map((e) => <li key={e.short}><b>{e.cgpa}</b>{e.short}<i><u style={{ width: `${Number(e.cgpa) * 10}%` }} /></i></li>)}</ul>}
              {seen && p.img && <img src={p.img} alt="" className={p.car ? "car" : undefined} />}
              <div><strong>{p.name}</strong><span>{p.line}</span></div>
            </Link>
          ))}
        </nav>
      </div>
    </>
  );
}
