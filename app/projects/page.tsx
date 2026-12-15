import { seo } from "@/lib/seo";
import Journey from "@/components/Journey";
import ProjectCards from "@/components/ProjectCards";

export const metadata = seo("/projects/", "Projects", "Four projects by Pavan Kalyan R: the RescueWave ambulance system, Fake Web Link Detection, the Rotaract Club website and the Quills and Swords bookshop.");

export default function Projects() {
  return (
    <>
      <Journey />
      <div className="day day--flat">
        <section className="sec in">
          <h2 data-split>All four at a glance</h2>
          <ProjectCards />
          <p className="note">Pictures are illustrations of each project&apos;s screens.</p>
        </section>
      </div>
    </>
  );
}
