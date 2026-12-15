import { seo } from "@/lib/seo";
import { Next, PageHead } from "@/components/ui";
import { education, internships, leadership, skills } from "@/data/profile";

export const metadata = seo("/experience/", "Experience & Skills", "Internships in AI and machine learning at PAT Technologies and QA testing at Siksha Lokam, MCA and BCA degrees, leadership and technical skills.");

export default function Experience() {
  return (
    <div className="day">
      <PageHead title="Two internships, two degrees">One internship in machine learning, one in software testing, and five years of computer applications behind them.</PageHead>
      <section className="sec">
        <h2 data-split>Internships</h2>
        <ol className="time">{internships.map((j) => (
          <li key={j.org} data-rise><span>{j.when}</span><div><h3>{j.role}</h3><p>{j.org}</p><ul>{j.points.map((p) => <li key={p}>{p}</li>)}</ul></div></li>
        ))}</ol>
      </section>
      <section className="sec">
        <h2 data-split>Education</h2>
        <div className="degrees" data-rise="kids">{education.map((e) => (
          <article key={e.short}><div className="cgpa" data-count={e.cgpa}>{e.cgpa}</div><div className="gauge"><i style={{ width: `${Number(e.cgpa) * 10}%` }} /></div><p>CGPA out of 10</p><h3>{e.degree} ({e.short})</h3><p>{e.school}</p><p>{e.when}</p></article>
        ))}</div>
      </section>
      <section className="sec">
        <h2 data-split>Skills</h2>
        <div className="skills" data-rise="kids">{skills.map((s) => <div key={s.group}><h3>{s.group}</h3><ul>{s.items.map((i) => <li key={i}>{i}</li>)}</ul></div>)}</div>
      </section>
      <section className="sec">
        <h2 data-split>Leadership</h2>
        <ol className="time" data-rise="kids">{leadership.map((l) => <li key={l.role}><span>{l.when}</span><div><h3>{l.role}</h3><p>{l.org}</p></div></li>)}</ol>
      </section>
      <Next href="/projects/" label="Next" title="Projects" />
    </div>
  );
}
