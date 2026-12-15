"use client";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { paints } from "@/data/cars";
import { profile } from "@/data/profile";
import Logo from "./Logo";

type Item = { label: string; hint?: string; run: () => void; color?: string };
type Menu = { x: number; y: number; title: string; items: Item[]; swatches?: boolean };

const copy = (t: string) => navigator.clipboard?.writeText(t);
const fire = (name: string, detail?: unknown) => dispatchEvent(new CustomEvent(name, { detail }));

/**
 * Replaces the browser's right-click menu with one that knows what was clicked:
 * a car, a photo, a link, selected text, the writing desk or the page itself.
 * Photos can't be saved with a right click, long press or drag. (A screenshot can never be blocked.)
 */
export default function Guard() {
  const router = useRouter(), path = usePathname();
  const [menu, setMenu] = useState<Menu | null>(null);
  const box = useRef<HTMLDivElement>(null), back = useRef<HTMLElement | null>(null);
  const close = useCallback(() => setMenu(null), []);
  useEffect(() => setMenu(null), [path]);

  useEffect(() => {
    const go = (href: string) => () => router.push(href);
    const build = (t: HTMLElement): Omit<Menu, "x" | "y"> => {
      const page: Item[] = [
        ...(history.length > 1 ? [{ label: "Back", run: () => history.back() }] : []),
        { label: "Copy link to this page", run: () => copy(location.href) },
        ...(path.startsWith("/garage") ? [] : [{ label: "Drive the GT500", run: go("/garage/#drive") }]),
        { label: "Download résumé", hint: "PDF", run: () => { const a = document.createElement("a"); a.href = profile.resumePdf; a.download = "pavan-kalyan-r-resume.pdf"; a.click(); } },
        { label: "Email Pavan", run: () => { location.href = `mailto:${profile.email}`; } },
      ];
      const picked = getSelection()?.toString().trim();
      if (picked) return { title: picked.length > 26 ? `${picked.slice(0, 26)}…` : picked, items: [{ label: "Copy text", run: () => copy(picked) }, { label: "Email this to Pavan", run: () => { location.href = `mailto:${profile.email}?body=${encodeURIComponent(`"${picked}"\n\n`)}`; } }, page[page.length - 2]] };
      if (t.closest(".desk")) return { title: "Writing desk", items: [{ label: "Undo last stroke", hint: "Ctrl Z", run: () => fire("desk", "undo") }, { label: "Next pen", run: () => fire("desk", "pen") }, { label: "Copy what I wrote", run: () => fire("desk", "copy") }, { label: "Clean sheet", run: () => fire("desk", "clear") }] };
      const shot = t.closest<HTMLElement>(".shot");
      if (shot) return { title: shot.querySelector("img")?.alt || "Photo", items: [{ label: "Open photo", run: () => shot.click() }, { label: "Copy link to the album", run: () => copy(location.href) }, { label: "Back to the top", run: () => scrollTo({ top: 0, behavior: "smooth" }) }] };
      if (t.closest(".box")) return { title: "Photo", items: [{ label: "Next photo", hint: "→", run: () => fire("album", 1) }, { label: "Previous photo", hint: "←", run: () => fire("album", -1) }, { label: "Close", hint: "Esc", run: () => fire("album", 0) }] };
      const link = t.closest<HTMLAnchorElement>("a[href]");
      if (link) {
        const mail = link.protocol === "mailto:", tel = link.protocol === "tel:";
        const raw = link.href.replace(/^(mailto|tel):/, "");
        return { title: (link.querySelector("strong, h3")?.textContent || link.textContent || "Link").trim().slice(0, 30), items: mail || tel ? [{ label: mail ? "Copy email address" : "Copy phone number", run: () => copy(raw) }, { label: mail ? "Write an email" : "Call", run: () => link.click() }] : [{ label: "Open", run: () => link.click() }, { label: "Open in a new tab", run: () => void open(link.href, "_blank", "noopener") }, { label: "Copy link", run: () => copy(link.href) }] };
      }
      if (t.closest(".hg, #studio")) return { title: "Paint shop", swatches: true, items: [...paints.map((p) => ({ label: p.name, color: p.c, run: () => fire("paint", p) })), { label: "Headlights on or off", run: () => fire("headlights") }, path.startsWith("/garage") ? { label: "Take it for a drive", run: () => document.getElementById("drive")?.scrollIntoView({ behavior: "smooth" }) } : { label: "Enter the garage", run: go("/garage/") }] };
      if (t.closest("#wall")) return { title: "Showroom wall", items: [{ label: "Take the tour", run: () => fire("wall", "tour") }, { label: "See the whole wall", run: () => fire("wall", "all") }, { label: "Open the studio", run: () => document.getElementById("studio")?.scrollIntoView({ behavior: "smooth" }) }] };
      return { title: "Pavan Kalyan", items: page };
    };
    const onMenu = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, [contenteditable]")) return; // people need paste and spelling there
      e.preventDefault();
      if (t.closest(".drive") || t.closest(".ctx")) return;
      back.current = document.activeElement as HTMLElement;
      setMenu({ x: e.clientX, y: e.clientY, ...build(t) });
    };
    const noDrag = (e: DragEvent) => { if ((e.target as HTMLElement).closest?.("img, video, canvas, a")) e.preventDefault(); };
    document.addEventListener("contextmenu", onMenu);
    document.addEventListener("dragstart", noDrag);
    return () => { document.removeEventListener("contextmenu", onMenu); document.removeEventListener("dragstart", noDrag); };
  }, [path, router]);

  useLayoutEffect(() => {
    const el = box.current;
    if (!menu || !el) return;
    const { offsetWidth: w, offsetHeight: h } = el, flipX = menu.x + w + 10 > innerWidth, flipY = menu.y + h + 10 > innerHeight;
    el.style.left = `${Math.max(10, flipX ? menu.x - w : menu.x)}px`;
    el.style.top = `${Math.max(10, flipY ? Math.min(menu.y - h, innerHeight - h - 10) : menu.y)}px`;
    el.style.transformOrigin = `${flipX ? "100%" : "0"} ${flipY ? "100%" : "0"}`;
    el.querySelector<HTMLElement>("button")?.focus({ preventScroll: true });
  }, [menu]);

  useEffect(() => {
    if (!menu) return;
    const out = (e: Event) => { if (!box.current?.contains(e.target as Node)) close(); };
    const key = (e: KeyboardEvent) => {
      const all = [...(box.current?.querySelectorAll<HTMLElement>("button") ?? [])], i = all.indexOf(document.activeElement as HTMLElement);
      if (e.key === "Escape" || e.key === "Tab") { e.preventDefault(); e.stopPropagation(); close(); back.current?.focus?.({ preventScroll: true }); }
      if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); all[(i + 1) % all.length]?.focus(); }
      if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); all[(i - 1 + all.length) % all.length]?.focus(); }
    };
    addEventListener("pointerdown", out, true);
    addEventListener("scroll", close, { passive: true });
    addEventListener("blur", close);
    addEventListener("keydown", key, true);
    return () => { removeEventListener("pointerdown", out, true); removeEventListener("scroll", close); removeEventListener("blur", close); removeEventListener("keydown", key, true); };
  }, [menu, close]);

  if (!menu) return null;
  const act = (i: Item) => { close(); i.run(); };
  const dots = menu.items.filter((i) => i.color), rows = menu.items.filter((i) => !i.color);
  return (
    <div ref={box} key={`${menu.x},${menu.y}`} className="ctx" role="menu" aria-label={menu.title}>
      <p><Logo />{menu.title}</p>
      {dots.length > 0 && <div className="ctx__dots">{dots.map((i) => <button key={i.label} role="menuitem" aria-label={i.label} title={i.label} style={{ background: i.color }} onClick={() => act(i)} />)}</div>}
      {rows.map((i) => <button key={i.label} role="menuitem" onClick={() => act(i)}>{i.label}{i.hint && <kbd>{i.hint}</kbd>}</button>)}
    </div>
  );
}
