/* eslint-disable @next/next/no-img-element */
import { seo } from "@/lib/seo";
import { Next, PageHead } from "@/components/ui";
import { education, leadership, profile } from "@/data/profile";

export const metadata = seo("/about/", "About", "Pavan Kalyan R is an MCA graduate in Bangalore working in Python, web development, software testing and machine learning. Read how he works and what he does outside code.");

export default function About() {
  return (
    <div className="day">
      <PageHead title="Curious by default, careful by habit" />
      <section className="sec intro" style={{ marginTop: "clamp(40px, 6vw, 90px)" }}>
        <div className="portrait" data-rise><img src={profile.photo} alt="Portrait of Pavan Kalyan" width={693} height={727} data-drift /></div>
        <div>
          <p className="statement" data-words>{profile.summary[0]}</p>
          <p className="lead" data-rise>{profile.summary[1]}</p>
          <dl className="facts" data-rise="kids">
            <div><dt>Based in</dt><dd>{profile.location}</dd></div>
            <div><dt>Available</dt><dd>Immediately</dd></div>
            <div><dt>Studied</dt><dd>{education.map((e) => e.short).join(" and ")}</dd></div>
            <div><dt>Speaks</dt><dd>{profile.languages.join(", ")}</dd></div>
          </dl>
        </div>
      </section>
      <section className="sec">
        <h2 data-split>What I bring</h2>
        <ul className="words" data-rise="kids">{profile.strengths.map((s) => <li key={s}>{s}</li>)}</ul>
      </section>
      <section className="sec">
        <h2 data-split>Beyond the classroom</h2>
        <ol className="time" data-rise="kids">{leadership.map((l) => <li key={l.role}><span>{l.when}</span><div><h3>{l.role}</h3><p>{l.org}</p></div></li>)}</ol>
      </section>
      <section className="sec">
        <h2 data-split>Out and about</h2>
        <div className="trio" data-rise="kids">
          {([["/album/balancing-act.webp", "Balancing act in the woods", 538, 723], ["/album/with-the-elephant.webp", "A quiet moment with an elephant", 679, 804], ["/album/seaside-straw-hat.webp", "Straw hat, sea breeze", 541, 752]] as const).map(([s, t, w, h]) => <figure key={s}><img src={s} alt={t} width={w} height={h} loading="lazy" /><figcaption>{t}</figcaption></figure>)}
        </div>
      </section>
      <section className="sec two">
        <img src="/gallery/showroom-mclaren.jpg" alt="Stepped shelves of miniature brand showrooms beside hanging plants" width={720} height={1280} loading="lazy" style={{ aspectRatio: "4 / 5", objectFit: "cover" }} data-rise />
        <div><h2 data-split>And I collect things</h2><p className="lead" data-rise>{profile.collectorIntro}</p></div>
      </section>
      <Next href="/experience/" label="Next" title="Experience" car="m5" />
    </div>
  );
}
