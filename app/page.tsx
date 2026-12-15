/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import HomeGarage from "@/components/HomeGarage";
import ProjectCards from "@/components/ProjectCards";
import { education, internships, profile, skills } from "@/data/profile";
import { seo } from "@/lib/seo";

export const metadata = seo("/", "Pavan Kalyan R | Python, Web & QA Portfolio", "Portfolio of Pavan Kalyan R, an MCA graduate in Bangalore working in Python, web development, software testing and machine learning. See his projects, résumé and 3D car garage.");

const COUNTS: [number, string, string][] = [
  [100, "+", "die-cast cars in the real collection"],
  [12, "", "showrooms built by hand"],
  [4, "", "software projects"],
  [2, "", "internships, in machine learning and testing"],
  [15, "+", "Parker pens"],
  [5, "", "languages spoken"],
];

const TILES = [
  ["/garage/#wall", "w", "/gallery/brand-wall.jpg", "The showroom wall", "Porsche, Ferrari, Mustang and nine more, each under its own sign."],
  ["/garage/", "n", "/gallery/hw-gold-vault.jpg", "The gold vault", "The red carpet of my Hot Wheels garage."],
  ["/plants/", "n", "/gallery/plant-blocks.jpg", "Plants", "Cuttings growing roots in glass."],
  ["/pens/", "n", "/gallery/parker-pens.jpg", "Pens", "Parkers in their cases, and a desk where you can write."],
  ["/album/", "n", "/album/with-the-elephant.webp", "Album", "People, places and one very patient elephant."],
];

export default function Page() {
  const ticker = [...new Set(skills.flatMap((s) => s.items))];
  return (
    <>
      <section className="open">
        <div className="open__pic" data-open-pic><img src={profile.photo} alt="Pavan Kalyan in glasses and a pinstripe shirt, looking off to the side against a clear sky" width={693} height={727} fetchPriority="high" /></div>
        <div className="open__copy" data-hero>
          <h1 data-split>Pavan Kalyan</h1>
          <p data-intro>MCA graduate in Bangalore. I build with Python and the web, I test what I build, and I collect very small cars.</p>
          <div className="row" data-intro>
            <Link className="btn btn--main" href="/projects/">See my projects</Link>
            <Link className="btn" href="/resume/">Read my résumé</Link>
          </div>
        </div>
        <div className="ticker" aria-hidden><div>{[0, 1].map((k) => ticker.map((t) => <span key={`${k}${t}`}>{t}</span>))}</div></div>
      </section>

      <HomeGarage />

      <div className="night">
        <section className="sec in">
          <h2 data-split>The numbers so far</h2>
          <div className="counts" data-rise="kids">{COUNTS.map(([n, s, t]) => <div key={t}><b><i data-count={n}>{n}</i>{s}</b><span>{t}</span></div>)}</div>
        </section>
        <section className="sec">
          <h2 data-split>Four projects, start to finish</h2>
          <p className="lead" data-rise>An ambulance network, a link checker, a club website and a bookshop. Each one has a page with the idea, the steps and a piece you can try.</p>
          <ProjectCards />
          <p className="note">Pictures are illustrations of each project&apos;s screens.</p>
        </section>
      </div>

      <div className="day">
        <section className="sec in intro">
          <div className="portrait" data-rise><img src="/album/pinstripe-blazer.webp" alt="Pavan in a pinstripe blazer in a parking lot" width={621} height={846} loading="lazy" data-drift style={{ objectPosition: "50% 20%" }} /></div>
          <div>
            <p className="statement" data-words>I like software that holds up: clean Python behind it, a simple interface in front of it, and someone who tried to break it before the users did.</p>
            <Link href="/about/" className="btn btn--main">More about me</Link>
            <dl className="facts" data-rise="kids">
              <div><dt>Degree</dt><dd>MCA, CGPA {education[0].cgpa}</dd></div>
              <div><dt>Based in</dt><dd>{profile.location}</dd></div>
              <div><dt>Available</dt><dd>Immediately</dd></div>
            </dl>
          </div>
        </section>
        <section className="sec">
          <h2 data-split>Where I&apos;ve worked</h2>
          <ol className="time">{internships.map((j) => <li key={j.org} data-rise><span>{j.when}</span><div><h3>{j.role}</h3><p>{j.org}</p><ul>{j.points.map((p) => <li key={p}>{p}</li>)}</ul></div></li>)}</ol>
        </section>
        <section className="sec">
          <h2 data-split>What I work with</h2>
          <div className="skills" data-rise="kids">{skills.map((s) => <div key={s.group}><h3>{s.group}</h3><ul>{s.items.map((i) => <li key={i}>{i}</li>)}</ul></div>)}</div>
        </section>
        <section className="sec two">
          <Link href="/resume/" className="rstack" aria-label="Open the résumé preview" data-rise><img src="/resume/page-2.webp" alt="" width={1406} height={1988} loading="lazy" /><img src="/resume/page-1.webp" alt="" width={1406} height={1988} loading="lazy" /></Link>
          <div><h2 data-split>The two-page version</h2><p className="lead" data-rise>Everything above on two sheets of paper: summary, skills, internships, projects and education.</p><div className="row"><Link className="btn btn--main" href="/resume/">Preview it</Link><a className="btn" href={profile.resumePdf} download="pavan-kalyan-r-resume.pdf">Download PDF</a></div></div>
        </section>
      </div>

      <div className="night">
        <section className="sec in">
          <Link className="play" href="/garage/#drive" data-rise><img src="/drive-poster.webp" alt="" width={1600} height={900} loading="lazy" /><div><h2>Race the parking lot</h2><p>My 1:64 diorama, at life size. Pick a car, beat the gates against the clock and look out for people crossing.</p><span className="btn btn--main">Take the keys</span></div></Link>
        </section>
        <section className="reel" data-reel>
          <div className="reel__track">
            <div className="reel__intro"><h2>Then there&apos;s the other obsession</h2><p className="lead">{profile.collectorIntro}</p></div>
            {TILES.map(([href, size, img, t, d]) => <Link key={t} href={href} className={`tile tile--${size}`}><img src={img} alt="" loading="lazy" /><div><strong>{t}</strong><span>{d}</span></div></Link>)}
          </div>
        </section>
      </div>
    </>
  );
}
