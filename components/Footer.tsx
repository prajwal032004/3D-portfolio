"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePathname } from "next/navigation";
import { profile } from "@/data/profile";
import SideCar from "./SideCar";
import Skyline from "./Skyline";

export default function Footer() {
  const root = useRef<HTMLElement>(null);
  const path = usePathname();
  const [time, setTime] = useState("");
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    const f = () => setTime(new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit" }).format(new Date()));
    f();
    const id = setInterval(f, 20000);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(root);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const st = { trigger: ".footer__scene", start: "top bottom", end: "bottom bottom", scrub: 0.8 };
      const car = root.current!.querySelector<HTMLElement>(".footer__car")!, body = car.querySelector(".side__body");
      const from = () => -car.offsetWidth * 1.5, to = () => innerWidth * 0.36 - car.offsetWidth * 0.2;
      // it arrives every time the road comes into view: drives in, brakes, dips its nose and settles.
      // A wheel is 13.8% of the car's length, so it turns exactly as far as the car travels.
      const come = gsap.timeline({ paused: true, defaults: { transformOrigin: "50% 80%" } })
        .fromTo(car, { x: from, "--roll": "0deg" }, { x: to, "--roll": () => `${((to() - from()) / (car.offsetWidth * 0.1384 * Math.PI)) * 360}deg`, duration: 2.7, ease: "power2.out" })
        .fromTo(body, { rotation: -0.5 }, { rotation: 1.1, duration: 0.9, ease: "power2.inOut" }, 1.5)
        .to(body, { rotation: 0, duration: 1.1, ease: "elastic.out(1, 0.45)" }, 2.5)
        .fromTo(car.querySelector(".side__tail"), { opacity: 0.35 }, { opacity: 1, duration: 0.3 }, 1.3)
        .to(car.querySelector(".side__tail"), { opacity: 0.45, duration: 0.5 }, 3.1);
      gsap.set(car, { x: from });
      ScrollTrigger.create({ trigger: ".footer__road", start: "top 96%", onEnter: () => come.invalidate().restart(), onLeaveBack: () => { come.pause(0); gsap.set(car, { x: from }); } });
      gsap.fromTo(".footer__sun", { yPercent: -70 }, { yPercent: 12, ease: "none", scrollTrigger: st });
      gsap.fromTo(".footer__far", { x: 30 }, { x: -30, ease: "none", scrollTrigger: st });
    });
    return () => mm.revert();
  }, [path]);
  const copy = () => navigator.clipboard?.writeText(profile.email).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2200); });
  return (
    <footer ref={root} className="footer">
      <div className="footer__main">
        <div>
          <h2 data-split-foot>Let&apos;s go for a drive</h2>
          <p>I&apos;m looking for a role in software, Python, testing or security, and I can start right away.</p>
          <div className="row">
            <a className="btn btn--main" href={`mailto:${profile.email}`}>Email me</a>
            <button className="btn" onClick={copy} aria-live="polite">{copied ? "Address copied" : profile.email}</button>
            <a className="btn" href={profile.phoneHref}>{profile.phone}</a>
          </div>
        </div>
        <nav className="footer__cols" aria-label="Footer">
          <div><h3>Work</h3><Link href="/about/">About</Link><Link href="/experience/">Experience</Link><Link href="/projects/">Projects</Link><Link href="/resume/">Résumé</Link></div>
          <div><h3>Play</h3><Link href="/garage/">Garage</Link><Link href="/garage/#drive">Drive the GT500</Link><Link href="/plants/">Plants</Link><Link href="/pens/">Pens</Link><Link href="/album/">Album</Link></div>
          <div><h3>Bengaluru</h3><p>{time ? `${time} here now` : "India"}</p><Link href="/contact/">Contact</Link></div>
          <div><h3>Speaks</h3><p>{profile.languages.join(", ")}</p></div>
        </nav>
      </div>
      <div className="footer__scene" aria-hidden>
        <i className="footer__sun" />
        <Skyline />
        <div className="footer__road" />
        <div className="footer__car"><SideCar lights /></div>
      </div>
      <div className="footer__end">
        <span>© 2026 {profile.name}</span>
        <Link href="/credits/">3D model credits</Link>
        <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>Back to the top</button>
      </div>
    </footer>
  );
}
