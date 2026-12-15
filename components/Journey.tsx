"use client";
/* eslint-disable @next/next/no-img-element */
import dynamic from "next/dynamic";
import Link from "next/link";
import { projects } from "@/data/profile";
import { useNearView } from "@/lib/hooks";
import SideCar from "./SideCar";

const Scene = dynamic(() => import("./three/JourneyScene"), { ssr: false });

/** The projects page: the GT500 drives from one project's billboard to the next as you scroll. */
export default function Journey() {
  const { ref, mounted, visible } = useNearView<HTMLElement>();
  return (
    <section ref={ref} className="road">
      <div className="road__gl">
        {mounted && <Scene track={ref} paused={!visible} />}
        <div className="trip" aria-hidden>{[0, 1, 2, 3, 4, 5].map((i) => <i key={i} style={{ left: `${i * 20}%` }} />)}<div className="trip__car"><SideCar /></div></div>
      </div>
      <div className="road__cards">
        <div className="road__stop"><header className="road__card"><div className="road__open"><h1 data-split>Four projects, one road</h1><p data-intro>Scroll to drive. Each billboard is something I built, from an ambulance network to a bookshop.</p></div></header></div>
        {projects.map((p) => (
          <div key={p.slug} className="road__stop" style={{ "--c": p.color } as React.CSSProperties}>
            <article className="road__card"><div>
              <p className="kind">{p.kind}</p>
              <h2>{p.name}</h2>
              <p>{p.line}</p>
              <ul className="steps">{p.points.map((x) => <li key={x.title}><span><b>{x.title}.</b> {x.text}</span></li>)}</ul>
              <p><b>Built with</b> {p.tech.slice(0, 5).join(", ")}</p>
              <div className="row"><Link className="btn btn--main" href={`/projects/${p.slug}/`}>Read the full story</Link></div>
            </div></article>
          </div>
        ))}
        <div className="road__stop"><div className="road__card"><div><h2>Where to next?</h2><p>I&apos;m looking for a role in software, Python, testing or security. The passenger seat is free.</p><div className="row"><Link className="btn btn--main" href="/contact/">Get in touch</Link><Link className="btn" href="/resume/">See the résumé</Link></div></div></div></div>
      </div>
    </section>
  );
}
