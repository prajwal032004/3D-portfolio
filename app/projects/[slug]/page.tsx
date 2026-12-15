/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Demo from "@/components/demos/Demo";
import SideCar from "@/components/SideCar";
import { Next, PageHead } from "@/components/ui";
import { projects } from "@/data/profile";
import { projectData, seo } from "@/lib/seo";

type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  return p ? seo(`/projects/${slug}/`, p.name, `${p.kind}. ${p.line}`, slug, `${p.name}, a project by Pavan Kalyan`) : {};
}
const TRY: Record<string, string> = { dispatch: "Send an ambulance", links: "Check a link yourself", responsive: "Resize the club site", shelf: "Pull a book off the shelf" };
const CARS = ["m4", "miata", "mustang69", "p930"];

export default async function ProjectPage({ params }: P) {
  const { slug } = await params;
  const i = projects.findIndex((x) => x.slug === slug), p = projects[i];
  if (!p) notFound();
  const n = projects[(i + 1) % projects.length];
  return (
    <div style={{ "--c": p.color } as React.CSSProperties}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(projectData(slug, p.name, p.line, p.tech)) }} />
      <div className="phero">
        <PageHead title={p.name}>{p.kind}. {p.line}</PageHead>
        <div className="phero__shots" data-intro><img src={p.shots[0]} alt={`Illustration of the main screen of ${p.name}`} width={1280} height={800} /><img src={p.shots[1]} alt={`Illustration of a second screen of ${p.name}`} width={1280} height={800} /></div>
      </div>
      <div className="day day--flat">
        <section className="sec in">
          <p className="note">The pictures above are illustrations of the project&apos;s screens.</p>
          <p className="statement" data-words style={{ maxWidth: "34ch", marginTop: 30 }}>{p.why}</p>
        </section>
        <section className="sec">
          <h2 data-split>How it works</h2>
          <ol className="flow" data-flow>{p.flow.map((f) => <li key={f.title}><h3>{f.title}</h3><p>{f.text}</p></li>)}<li className="flow__car" aria-hidden><SideCar /></li></ol>
        </section>
        <section className="sec"><h2 data-split>{TRY[p.demo]}</h2><div data-rise><Demo kind={p.demo} /></div></section>
        <section className="sec"><h2 data-split>What I built</h2><div className="pmeta" data-rise="kids">{p.points.map((x) => <div key={x.title}><h3>{x.title}</h3><p>{x.text}</p></div>)}</div></section>
        <section className="sec"><h2 data-split>What each part does</h2><ul className="uses" data-rise="kids">{p.uses.map((u) => <li key={u.name}><b>{u.name}</b><span>{u.for}</span></li>)}</ul></section>
        <Next href={`/projects/${n.slug}/`} label="Next project" title={n.name} car={CARS[i % 4]} />
      </div>
    </div>
  );
}
