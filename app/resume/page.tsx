/* eslint-disable @next/next/no-img-element */
import { seo } from "@/lib/seo";
import { Next, PageHead } from "@/components/ui";
import { profile } from "@/data/profile";

export const metadata = seo("/resume/", "Résumé", "Preview or download the résumé of Pavan Kalyan R, MCA graduate in Bangalore: Python, web development, MySQL, software testing and machine learning.");

export default function Resume() {
  return (
    <div className="day">
      <PageHead title="Résumé">Read it here or take the PDF with you.</PageHead>
      <section className="sec resume" style={{ marginTop: "clamp(36px, 5vw, 70px)" }}>
        <div className="sheets">
          <img src="/resume/page-1.webp" width={1406} height={1988} alt="Résumé page 1: summary, technical skills, internships and projects. The same details are on the About, Experience and Projects pages." />
          <img src="/resume/page-2.webp" width={1406} height={1988} loading="lazy" alt="Résumé page 2: education, extracurricular activities, strengths and personal details." />
        </div>
        <aside data-intro>
          <a className="btn btn--main" href={profile.resumePdf} download="pavan-kalyan-r-resume.pdf">Download PDF</a>
          <a className="btn" href={profile.resumePdf} target="_blank" rel="noreferrer">Open in new tab</a>
          <a className="btn" href={`mailto:${profile.email}`}>Email me</a>
          <p>2 pages, 50 KB. Available immediately.</p>
        </aside>
      </section>
      <Next href="/garage/" label="Off the clock" title="Garage & Drive" />
    </div>
  );
}
