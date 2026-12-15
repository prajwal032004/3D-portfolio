import type { Metadata } from "next";
import { PageHead } from "@/components/ui";
import { cars, castingsCredit, peopleCredit, toyCarCredit } from "@/data/cars";
export const metadata: Metadata = { title: "3D model credits", robots: { index: false } };
export default function Credits() {
  return (
    <div className="night">
      <PageHead title="Credits">These artists shared the 3D models used on this site. The models were simplified, repainted and compressed for the web. Car names and badges belong to their makers, who are not affiliated with this site.</PageHead>
      <section className="sec">
        <ul className="credits">{[...cars.map((c) => c.credit), castingsCredit, peopleCredit, toyCarCredit].map((c) => <li key={c.title}><a href={c.url} target="_blank" rel="noreferrer">{c.title}</a><span>{c.author}</span><a href={c.licenseUrl} target="_blank" rel="noreferrer">{c.license}</a></li>)}</ul>
        <p className="note">The handwriting reader on the pens page was trained on EMNIST (Cohen, Afshar, Tapson and van Schaik, 2017), which is based on NIST Special Database 19.</p>
      </section>
    </div>
  );
}
