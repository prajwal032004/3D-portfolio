/* eslint-disable @next/next/no-img-element */
import { seo } from "@/lib/seo";
import PlantStage from "@/components/PlantStage";
import { Next, PageHead } from "@/components/ui";

export const metadata = seo("/plants/", "Plants", "Cuttings rooting in glass tubes on rope-hung shelves and wooden blocks, grown by Pavan Kalyan in Bangalore.");

const STEPS = [
  ["Cut below a node", "The small bump on the stem is where new roots come from."],
  ["Stand it in water", "A test tube holds one cutting upright and shows everything."],
  ["Wait for white roots", "They take a few weeks. Glass makes the waiting interesting."],
  ["Pot it or leave it", "Some go into soil. Plenty stay on the wall, because they look good there."],
];

export default function Plants() {
  return (
    <div className="night">
      <PageHead title="Roots in glass">Between the cars there&apos;s a jungle. Cuttings grow in test tubes, so you can watch every root form.</PageHead>
      <PlantStage />
      <section className="sec two">
        <img src="/gallery/plant-ladder.jpg" alt="Rope-hung wooden shelves holding test tubes of rooting cuttings" width={720} height={1280} loading="lazy" style={{ aspectRatio: "4 / 5", objectFit: "cover" }} data-rise />
        <div><h2 data-split>The rope ladder</h2><p className="lead" data-rise>Wooden shelves hung on rope, with a row of tubes on each step and a different cutting in every tube.</p></div>
      </section>
      <section className="sec">
        <h2 data-split>From cutting to plant</h2>
        <ol className="flow flow--plain" data-rise="kids">{STEPS.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol>
      </section>
      <section className="sec two two--flip">
        <div><h2 data-split>Blocks on a white wall</h2><p className="lead" data-rise>Each wooden block holds its own glass. They move around whenever a cutting outgrows its neighbours.</p></div>
        <img src="/gallery/plant-blocks.jpg" alt="Wooden block propagation stations arranged on a white wall" width={720} height={1280} loading="lazy" style={{ aspectRatio: "4 / 5", objectFit: "cover" }} data-rise />
      </section>
      <Next href="/pens/" label="Next room" title="Pens" car="p930" />
    </div>
  );
}
