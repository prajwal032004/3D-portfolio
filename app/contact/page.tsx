import { seo } from "@/lib/seo";
import { PageHead } from "@/components/ui";
import { profile } from "@/data/profile";

export const metadata = seo("/contact/", "Contact", "Email or call Pavan Kalyan R about software, Python, QA and security roles. Based in Bangalore and available immediately.");

export default function Contact() {
  return (
    <div className="day day--full">
      <PageHead title="Let's talk">I&apos;m open to software, Python, QA and security roles, and I can start immediately.</PageHead>
      <section className="sec" style={{ marginTop: "clamp(40px, 6vw, 90px)" }}>
        <a className="bigmail" href={`mailto:${profile.email}`} data-intro>{profile.email}</a>
        <div className="cards3" style={{ marginTop: "clamp(36px, 5vw, 70px)" }} data-intro>
          <a href={profile.phoneHref}><h3>Call</h3><span>{profile.phone}</span></a>
          <a href={profile.resumePdf} download="pavan-kalyan-r-resume.pdf"><h3>Résumé</h3><span>Download the PDF</span></a>
          <div><h3>Based in</h3><span>{profile.location}</span></div>
          <div><h3>Write in</h3><span>{profile.languages.join(", ")}</span></div>
        </div>
      </section>
    </div>
  );
}
