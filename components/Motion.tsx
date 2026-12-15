"use client";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText);
  ScrollTrigger.config({ ignoreMobileResize: true });
}
const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;

const afterLoader = (fn: () => void) => {
  if (document.documentElement.classList.contains("loaded")) { fn(); return () => {}; }
  addEventListener("loader-done", fn, { once: true });
  return () => removeEventListener("loader-done", fn);
};

/**
 * All page motion in one place. Markup opts in with data attributes:
 *  data-split  headline lines slide up from a mask
 *  data-intro  blocks that follow the page headline in
 *  data-rise   blocks rise as they enter (data-rise="kids" staggers the children)
 *  data-words  text lights up word by word with the scroll
 *  data-drift  image drifts inside its frame
 *  data-reel   section pins and travels sideways (desktop)
 *  data-hero   copy that leaves as the opening scrolls away
 *  data-count  number counts up to its value
 *  data-flow   the little car drives along the steps
 */
export default function Motion() {
  const path = usePathname();

  // smooth wheel scrolling, driven by the same clock as GSAP
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce), (hover: none)").matches) return;
    const lenis = new Lenis({ lerp: 0.12, anchors: true });
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(raf); lenis.destroy(); };
  }, []);

  // header hides on the way down, returns on the way up
  useEffect(() => {
    const nav = document.querySelector(".nav"), bar = document.querySelector<HTMLElement>(".nav__bar");
    nav?.classList.remove("is-hidden");
    const st = ScrollTrigger.create({ start: 0, end: "max", onUpdate: (s) => { nav?.classList.toggle("is-hidden", s.direction === 1 && s.scroll() > 200); if (bar) bar.style.transform = `scaleX(${s.progress})`; } });
    return () => st.kill();
  }, [path]);

  useIso(() => {
    const mm = gsap.matchMedia();
    const main = document.getElementById("main")!;
    const all = (q: string) => gsap.utils.toArray<HTMLElement>(q, main);
    let alive = true;
    let stop = () => {};

    // created first, because the pin changes the position of everything after it
    mm.add("(prefers-reduced-motion: no-preference) and (min-width: 901px)", () => {
      all("[data-reel]").forEach((sec) => {
        const track = sec.firstElementChild as HTMLElement;
        const dist = () => track.scrollWidth - innerWidth;
        const move = gsap.to(track, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: sec, start: "top top", end: () => `+=${dist()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1 } });
        track.querySelectorAll("img").forEach((im) =>
          gsap.fromTo(im, { xPercent: -5, scale: 1.12 }, { xPercent: 5, scale: 1.12, ease: "none", scrollTrigger: { trigger: im.parentElement, containerAnimation: move, start: "left right", end: "right left", scrub: true } })
        );
      });
    });

    mm.add("(prefers-reduced-motion: no-preference)", (ctx) => {
      const heads = all("[data-split]"), intro = all("[data-intro]");
      if (heads.length) gsap.set(heads, { autoAlpha: 0 });
      if (intro.length) gsap.set(intro, { autoAlpha: 0, y: 26 });
      stop = afterLoader(() => document.fonts.ready.then(() => {
        if (!alive) return;
        ctx.add(() => {
          heads.forEach((el) => {
            gsap.set(el, { autoAlpha: 1 });
            SplitText.create(el, {
              type: "lines", mask: "lines", linesClass: "ln", autoSplit: true,
              onSplit: (s) => gsap.from(s.lines, { yPercent: 125, duration: 1.15, ease: "expo.out", stagger: 0.09, scrollTrigger: { trigger: el, start: "top 90%", once: true } }),
            });
          });
          if (intro.length) gsap.to(intro, { autoAlpha: 1, y: 0, duration: 1, ease: "power3.out", stagger: 0.08, delay: 0.35 });
        });
        ScrollTrigger.refresh();
      }));

      all("[data-rise]").forEach((el) => {
        const t = el.dataset.rise === "kids" ? Array.from(el.children) : el;
        gsap.from(t, { y: 46, autoAlpha: 0, duration: 1, ease: "power3.out", stagger: 0.07, clearProps: "transform", scrollTrigger: { trigger: el, start: "top 88%", once: true } });
      });
      all("[data-words]").forEach((el) => {
        const s = SplitText.create(el, { type: "words" });
        gsap.from(s.words, { opacity: 0.16, stagger: 0.1, ease: "none", scrollTrigger: { trigger: el, start: "top 82%", end: "bottom 52%", scrub: 0.5 } });
      });
      all("[data-drift]").forEach((el) => gsap.fromTo(el, { yPercent: -4 }, { yPercent: 4, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } }));
      const leave = { trigger: ".open", start: "top top", end: "bottom top", scrub: true };
      all("[data-hero]").forEach((el) => gsap.to(el, { yPercent: -18, ease: "none", scrollTrigger: leave }));
      all("[data-open-pic]").forEach((el) => {
        gsap.to(el, { yPercent: 10, ease: "none", scrollTrigger: leave });
        gsap.from(el.firstElementChild, { scale: 1.12, duration: 2.2, ease: "expo.out", transformOrigin: "60% 100%" });
      });
      all("[data-count]").forEach((el) => {
        const end = el.dataset.count!, digits = (end.split(".")[1] ?? "").length, o = { v: 0 };
        gsap.to(o, { v: Number(end), duration: 1, ease: "sine.out", scrollTrigger: { trigger: el, start: "top 90%", once: true }, onUpdate: () => { el.textContent = o.v.toFixed(digits); }, onComplete: () => { el.textContent = end; } });
      });
      all(".gauge i").forEach((el) => gsap.from(el, { scaleX: 0, duration: 1.6, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 92%", once: true } }));
      all("[data-flow]").forEach((el) => {
        const car = el.querySelector<HTMLElement>(".flow__car");
        if (car) gsap.fromTo(car, { x: 0, "--roll": "0deg" }, { x: () => el.clientWidth - car.clientWidth, "--roll": () => `${((el.clientWidth - car.clientWidth) / (car.clientWidth * 0.1384 * Math.PI)) * 360}deg`, ease: "none", scrollTrigger: { trigger: el, start: "top 75%", end: "bottom 45%", scrub: 0.7, invalidateOnRefresh: true } });
        gsap.from(Array.from(el.querySelectorAll("li:not(.flow__car)")), { y: 46, autoAlpha: 0, duration: 0.9, ease: "power3.out", stagger: 0.12, clearProps: "transform", scrollTrigger: { trigger: el, start: "top 82%", once: true } });
      });
    });

    // cards lean towards the pointer
    mm.add("(prefers-reduced-motion: no-preference) and (hover: hover)", () => {
      const offs = all(".pcard").map((el) => {
        gsap.set(el, { transformPerspective: 1100 });
        const rx = gsap.quickTo(el, "rotationX", { duration: 0.6, ease: "power3" }), ry = gsap.quickTo(el, "rotationY", { duration: 0.6, ease: "power3" });
        const mv = (e: PointerEvent) => { const b = el.getBoundingClientRect(); ry(((e.clientX - b.left) / b.width - 0.5) * 5); rx((0.5 - (e.clientY - b.top) / b.height) * 4); };
        const out = () => { rx(0); ry(0); };
        el.addEventListener("pointermove", mv);
        el.addEventListener("pointerleave", out);
        return () => { el.removeEventListener("pointermove", mv); el.removeEventListener("pointerleave", out); };
      });
      return () => offs.forEach((f) => f());
    });
    return () => { alive = false; stop(); mm.revert(); };
  }, [path]);
  return null;
}
